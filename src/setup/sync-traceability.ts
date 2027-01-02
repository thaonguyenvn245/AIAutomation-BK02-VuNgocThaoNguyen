import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REPORTS_DIR, ROOT_DIR } from '../utils/env.config';
import { splitRow, TC_FILES, tcCatalog, type TestCase } from '../utils/tcCatalog';

/**
 * npm run rtm: nối REQ → TC → script → kết quả của lượt chạy gần nhất (reports/results.json).
 * - Ghi docs/traceability/_book-api/traceability_matrix.md
 * - Thêm hoặc cập nhật cột cuối "Automation Script" trong bộ TC gốc, không đụng các cột khác.
 * - Cập nhật cột automation của RTM module được cấp (AUTH, USER) và mục đối soát trong index TC.
 */
const COLUMN = 'Automation Script';
const RTM = 'docs/traceability/_book-api/traceability_matrix.md';

interface Outcome {
  file: string;
  passed: number;
  expectedFail: number;
  failed: number;
  skipped: number;
  changed: boolean;
  bugs: Set<string>;
}

interface JsonSuite {
  suites?: JsonSuite[];
  specs?: { title: string; file: string; tests: JsonTest[] }[];
}

interface JsonTest {
  status: string;
  expectedStatus: string;
  annotations: { type: string; description?: string }[];
}

function readOutcomes(): { outcomes: Map<string, Outcome>; startedAt: Date; total: number } {
  const report = JSON.parse(readFileSync(path.join(REPORTS_DIR, 'results.json'), 'utf8')) as {
    suites: JsonSuite[];
    stats: { startTime: string };
  };
  const outcomes = new Map<string, Outcome>();
  let total = 0;
  const visit = (suite: JsonSuite): void => {
    for (const { title, file, tests } of suite.specs ?? []) {
      for (const run of tests) {
        total++;
        for (const id of title.match(/BK_\w+?_TC_\d+/g) ?? []) {
          const outcome = outcomes.get(id) ?? { file, passed: 0, expectedFail: 0, failed: 0, skipped: 0, changed: false, bugs: new Set() };
          // TC có thể nằm ở cả spec riêng và luồng E2E: ưu tiên trỏ tới spec riêng.
          if (outcome.file.includes('e2e/')) outcome.file = file;
          if (run.status === 'skipped') outcome.skipped++;
          else if (run.status !== 'expected') outcome.failed++;
          else if (run.expectedStatus === 'failed') outcome.expectedFail++;
          else outcome.passed++;
          for (const { type, description = '' } of run.annotations) {
            if (type === 'deviation') outcome.changed = true;
            if (type.startsWith('known-bug')) outcome.bugs.add(`${description.split(':')[0]} ${type === 'known-bug' ? '(Open)' : '(Verified)'}`);
          }
          outcomes.set(id, outcome);
        }
      }
    }
    suite.suites?.forEach(visit);
  };
  report.suites.forEach(visit);
  return { outcomes, startedAt: new Date(report.stats.startTime), total };
}

function resultOf({ failed, expectedFail, skipped, passed, changed }: Outcome): string {
  const runs = failed + expectedFail + skipped + passed;
  const suffix = runs > 1 ? ` (${runs} biến thể)` : '';
  if (failed) return `❌ FAIL (Unexpected)${suffix}`;
  if (changed) return `⚠️ FAIL (Expected Mismatch)${suffix}`;
  if (expectedFail) return `🐞 FAIL (Known Bug)${suffix}`;
  return `${skipped ? '⏭️ SKIPPED' : '✅ PASS'}${suffix}`;
}

const specPath = (file: string) => `src/tests/${file.replace(/^.*src\/tests\//, '')}`;

/** Tên yêu cầu theo REQ ID, đọc từ docs/requirements. */
function readRequirements(): Map<string, string> {
  const names = new Map<string, string>();
  for (const file of globSync('docs/requirements/_book-api/{auth,user}/**/*.md', { cwd: ROOT_DIR })) {
    for (const line of readFileSync(path.join(ROOT_DIR, file), 'utf8').split('\n')) {
      const cells = splitRow(line);
      if (/^\| REQ-BK-(AUTH|USER)-\d+ \|/.test(line) && cells.length > 6 && !names.has(cells[0]!)) names.set(cells[0]!, cells[1]!);
    }
  }
  return names;
}

function updateTestCaseFiles(outcomes: Map<string, Outcome>, day: string): void {
  for (const file of globSync(TC_FILES, { cwd: ROOT_DIR })) {
    const target = path.join(ROOT_DIR, file);
    let inTable = false;
    let hasColumn = false;
    const lines = readFileSync(target, 'utf8').split('\n').map((line) => {
      const isHeader = line.startsWith('| TC ID | REQ ID |') && line.includes('| Test Scenario |');
      if (isHeader) {
        inTable = true;
        hasColumn = line.trimEnd().endsWith(`| ${COLUMN} |`);
        return hasColumn ? line : `${line} ${COLUMN} |`;
      }
      if (!line.startsWith('|')) inTable = false;
      if (!inTable) return line;
      if (/^\|[-| :]+\|$/.test(line.trim())) return hasColumn ? line : `${line}---|`;
      const id = splitRow(line)[0]!;
      const outcome = outcomes.get(id);
      const spec = outcome && specPath(outcome.file);
      const cell = outcome ? `[${path.basename(spec!)}](${path.posix.relative(path.posix.dirname(file), spec!)}) · ${resultOf(outcome)} · ${day}` : 'Chưa tự động hoá';
      const original = hasColumn ? line.replace(/ (?:(?!(?<!\\)\|).)* \|$/, '') : line;
      return `${original} ${cell} |`;
    });
    writeFileSync(target, lines.join('\n'));
  }
}

function writeMatrix(outcomes: Map<string, Outcome>, startedAt: Date, total: number, day: string): void {
  const names = readRequirements();
  const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
  const cases = [...tcCatalog.values()].filter(({ module }) => ['AUTH', 'USER'].includes(module)).sort(byId);
  const automated = cases.filter(({ id }) => outcomes.has(id));
  const broken = automated.flatMap(({ id, reqs }) => reqs.filter((req) => !names.has(req)).map((req) => `${id} → ${req}`));
  if (broken.length > 0) throw new Error(`Chuỗi truy vết đứt: ${broken.join(', ')}`);

  const link = (file: string) => path.posix.relative(path.posix.dirname(RTM), file);
  const rows = automated.flatMap((testCase) =>
    testCase.reqs.map((req) => {
      const outcome = outcomes.get(testCase.id)!;
      const spec = specPath(outcome.file);
      const bugs = [...outcome.bugs].map((bug) => `[${bug}](../../bugs/_book-api/README.md)`).join('<br>') || '—';
      return `| ${req} | ${names.get(req)} | [${testCase.id}](${link(testCase.file)}) | ${testCase.platform} | ${testCase.priority} | [${path.basename(spec)}](${link(spec)}) | ${resultOf(outcome)} | ${bugs} |`;
    }),
  );

  const count = (list: TestCase[], platform: string, priority?: string) =>
    list.filter((testCase) => testCase.platform === platform && (!priority || testCase.priority === priority)).length;
  const summary = ['API', 'Web', 'Android'].map(
    (platform) =>
      `| ${platform} | ${count(automated, platform)}/${count(cases, platform)} | ${count(automated, platform, 'Critical')}/${count(cases, platform, 'Critical')} | ${count(automated, platform, 'High')}/${count(cases, platform, 'High')} |`,
  );
  const coverage = [...names].filter(([req]) => req.startsWith('REQ-BK-AUTH')).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([req, name]) => {
    const own = cases.filter(({ reqs }) => reqs.includes(req));
    const done = own.filter(({ id }) => outcomes.has(id));
    const state = done.length === 0 ? '⬜ Chưa tự động' : done.length === own.length ? '✅ Đủ' : '🟨 Một phần';
    return `| ${req} | ${name} | ${own.map(({ id }) => id.replace('BK_AUTH_', '')).join(', ')} | ${done.length}/${own.length} | ${state} |`;
  });

  const tests = [...outcomes.values()];
  const failed = tests.filter((outcome) => outcome.failed).length;
  const text = `# Ma trận truy vết BK02: REQ → TC → script → kết quả

> Sinh bằng \`npm run rtm\` từ \`reports/results.json\`, không sửa tay. Lượt chạy: ${day}, ${startedAt.toISOString()}, ${total} test, ${automated.length} TC ID, ${failed} TC FAIL ngoài dự kiến.

- **✅ PASS**: Actual Result khớp Expected Result.
- **🐞 FAIL (Known Bug)**: fail đúng triệu chứng của bug đang Open, không sửa assert.
- **⚠️ FAIL (Expected Mismatch)**: app trả khác Expected của TC gốc, chờ xác nhận là TC cũ hay bug. Assert giữ đúng Expected gốc. Chi tiết: [báo cáo review](../../reviews/2027-01-01-review-testcases.md).

## 1. Độ phủ theo nền tảng (module AUTH và USER)

| Nền tảng | TC đã tự động | Critical | High |
|---|---:|---:|---:|
${summary.join('\n')}

Android chạy trên emulator ở máy cá nhân, không chạy trên CI.

## 2. Chuỗi truy vết của TC đã tự động

| REQ ID | Yêu cầu | TC ID | Nền tảng | Priority | Script | Test Result | Bug |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## 3. Độ phủ theo REQ của module AUTH

| REQ ID | Yêu cầu | TC (\`BK_AUTH_…\`) | Đã tự động | Trạng thái |
|---|---|---|---:|---|
${coverage.join('\n')}
`;
  mkdirSync(path.join(ROOT_DIR, path.dirname(RTM)), { recursive: true });
  writeFileSync(path.join(ROOT_DIR, RTM), text);
  process.stdout.write(`RTM: ${automated.length} TC, ${rows.length} cặp REQ-TC, ${failed} FAIL\n`);
}

const MODULES = ['AUTH', 'USER'] as const;
const BLOCK_START = '<!-- BK02:BEGIN, sinh bằng npm run rtm -->';
const BLOCK_END = '<!-- BK02:END -->';
const RTM_HEADER = '| REQ ID | Yêu cầu | Nền tảng | TC IDs | Trạng thái |';
const TODO_HEADER = '| TC ID | Nền tảng | Priority | Automation dự kiến | Ghi chú |';

const bar = (done: number, total: number) => '▰'.repeat(Math.floor((done / total) * 10)).padEnd(10, '▱');

/** Thay phần đầu của ô trạng thái, giữ ghi chú đi sau như "· REQ đã sửa". */
const withState = (cell: string, state: string) => cell.replace(/^(✅ Đã automate|🟣 Automate một phần( \(\d+\/\d+ TC\))?|🟡 Thủ công)/, state);

/** RTM module được cấp: cập nhật trạng thái từng REQ, thêm cột script và kết quả lần chạy cuối. */
function updateModuleMatrix(module: (typeof MODULES)[number], outcomes: Map<string, Outcome>, day: string): void {
  const key = module.toLowerCase();
  const file = `docs/traceability/_book-api/${key}/traceability_matrix_${key}.md`;
  const target = path.join(ROOT_DIR, file);
  const cases = [...tcCatalog.values()].filter((testCase) => testCase.module === module);
  const done = cases.filter(({ id }) => outcomes.has(id)).length;
  const cell = (id: string) => {
    const outcome = outcomes.get(id)!;
    const spec = specPath(outcome.file);
    return `[${id.replace(/^BK_[A-Z]+_/, '')}](${path.posix.relative(path.posix.dirname(file), spec)}) ${resultOf(outcome)}`;
  };
  const reqs = { all: 0, some: 0, none: 0 };
  let table: 'rtm' | 'todo' | undefined;
  const lines = readFileSync(target, 'utf8').split('\n').map((line) => {
    if (line.startsWith(RTM_HEADER)) table = 'rtm';
    else if (line.startsWith(TODO_HEADER)) table = 'todo';
    else if (!line.startsWith('|')) table = undefined;
    if (line.startsWith(RTM_HEADER)) return `${RTM_HEADER} Automation: script và kết quả lần chạy cuối |`;
    if (line.startsWith(TODO_HEADER)) return `${TODO_HEADER} Automation thực tế |`;
    if (table && /^\|[-| :]+\|$/.test(line)) return '|---|---|---|---|---|---|';
    if (!table) return line;
    const cells = splitRow(line).slice(0, 5);
    if (table === 'todo') return `| ${cells.join(' | ')} | ${outcomes.has(cells[0]!) ? cell(cells[0]!) : 'Chưa'} |`;
    const ids = cells[3]!.match(/BK_\w+?_TC_\d+/g) ?? [];
    const own = ids.filter((id) => outcomes.has(id));
    const state = own.length === 0 ? 'none' : own.length === ids.length ? 'all' : 'some';
    reqs[state]++;
    cells[4] = withState(cells[4]!, { none: '🟡 Thủ công', all: '✅ Đã automate', some: `🟣 Automate một phần (${own.length}/${ids.length} TC)` }[state]);
    return `| ${cells.join(' | ')} | ${own.map(cell).join('<br>') || '—'} |`;
  });
  const percent = Math.round((done / cases.length) * 100);
  const text = lines
    .join('\n')
    .replace(/\*\*\d+\/\d+ TC có script automation\*\* · \*\*[^*]+\*\*/, `**${done}/${cases.length} TC có script automation** · **lần chạy cuối ${day}**`)
    .replace(/^\| Automation Coverage \|.*$/m, `| Automation Coverage | \`${bar(done, cases.length)}\` | **${done}/${cases.length}** TC (${percent}%) |`)
    .replace(/(\| ✅ Đã automate \|.*\n\|[-:| ]+\|\n\| )\d+ \| \d+ \| \d+/, `$1${reqs.all} | ${reqs.some} | ${reqs.none}`)
    .replace(/Automation: [^·|]+· Checklist: ([^·|]+)· Kết quả chạy: [^·|]+·/, `Automation: \`src/tests/\` · Checklist: $1· Kết quả chạy: \`reports/results.json\`, ${day} ·`)
    .replace(' — chưa nối được vì TC chưa chạy', ', nối ở cột kết quả')
    .replace(/^1\. ▶️ .*$/m, `1. ▶️ **${cases.length - done} TC chưa có script**, chưa chạy trong gói BK02. Lý do loại: [automation-case-selection.md](../../../automation-case-selection.md)`)
    .replace(/^2\. 🟡 .*$/m, '2. 🟡 **Xử lý TC lệch bản gốc:** [báo cáo review](../../../reviews/2027-01-01-review-testcases.md)')
    .replace(/^## 4\. .*$/m, '## 4. Trạng thái automate của từng TC')
    .replace(/— chưa có script automation/, '— mã TC được kiểm khi nạp test');
  writeFileSync(target, text);
}

/** Ghi kết quả chọn và chạy của gói vào mục "Đối soát cột Automation" trong index TC. Nội dung gốc giữ nguyên. */
function updateIndex(module: (typeof MODULES)[number], outcomes: Map<string, Outcome>, day: string): void {
  const target = path.join(ROOT_DIR, `docs/testcases/_book-api/${module.toLowerCase()}/TEST_CASES_${module}_SUMMARY.md`);
  const rows = ['Android', 'API', 'Web'].map((platform) => {
    const all = [...tcCatalog.values()].filter((testCase) => testCase.module === module && testCase.platform === platform);
    const results = all.flatMap(({ id }) => outcomes.get(id) ?? []).map(resultOf);
    const count = (icon: string) => results.filter((result) => result.startsWith(icon)).length;
    return `| ${platform} | ${all.length} | ${results.length} | ${all.length - results.length} | ${count('✅')} | ${count('⚠️')} | ${count('🐞')} | ${count('❌')} |`;
  });
  const block = `${BLOCK_START}
### Đối soát gói BK02 (lần chạy ${day})

| Nền tảng | Tổng TC | Đã tự động | Không chọn | ✅ PASS | ⚠️ FAIL (Expected Mismatch) | 🐞 FAIL (Known Bug) | ❌ FAIL (Unexpected) |
|---|---:|---:|---:|---:|---:|---:|---:|
${rows.join('\n')}

Lý do không chọn: [automation-case-selection.md](../../../automation-case-selection.md). TC lệch: [báo cáo review](../../../reviews/2027-01-01-review-testcases.md).
${BLOCK_END}
`;
  const source = readFileSync(target, 'utf8');
  const old = new RegExp(`${BLOCK_START}[\\s\\S]*?${BLOCK_END}\\n`);
  const next = old.test(source) ? source.replace(old, () => block) : source.replace(/(\n## Đối soát cột Automation\n\n)/, (heading) => `${heading}${block}\n`);
  if (!next.includes(BLOCK_START)) throw new Error(`Không thấy mục "Đối soát cột Automation" trong index ${module}`);
  writeFileSync(target, next);
}

const { outcomes, startedAt, total } = readOutcomes();
const day = startedAt.toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }).replaceAll('/', '-');
writeMatrix(outcomes, startedAt, total, day);
updateTestCaseFiles(outcomes, day);
for (const module of MODULES) {
  updateModuleMatrix(module, outcomes, day);
  updateIndex(module, outcomes, day);
}
