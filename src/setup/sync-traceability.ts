import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REPORTS_DIR, ROOT_DIR } from '../utils/env.config';
import { splitRow, TC_FILES, tcCatalog, type TestCase } from '../utils/tcCatalog';

/**
 * npm run rtm: nối REQ → TC → script → kết quả của lượt chạy gần nhất (reports/results.json).
 * - Ghi docs/traceability/_book-api/traceability_matrix.md
 * - Thêm hoặc cập nhật cột cuối "Automation Script" trong bộ TC gốc, không đụng các cột khác.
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
            if (type === 'spec-changed') outcome.changed = true;
            if (type.startsWith('known-bug')) outcome.bugs.add(`${description.split(':')[0]} ${type === 'known-bug' ? '(còn lỗi)' : '(không còn tái hiện)'}`);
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
  const suffix = `${changed ? ' · kỳ vọng đã đổi' : ''}${runs > 1 ? ` (${runs} biến thể)` : ''}`;
  if (failed) return `❌ FAIL${suffix}`;
  if (expectedFail) return `🐞 Lỗi đã biết${suffix}`;
  return `${skipped ? '⏭️ SKIP' : '✅ PASS'}${suffix}`;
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

> Sinh bằng \`npm run rtm\` từ \`reports/results.json\`, không sửa tay. Lượt chạy: ${day}, ${startedAt.toISOString()}, ${total} test, ${automated.length} TC ID, ${failed} TC FAIL.

- **✅ PASS**: đạt. **🐞 Lỗi đã biết**: test đang fail đúng triệu chứng của bug đã ghi, không sửa assert.
- **kỳ vọng đã đổi**: ứng dụng đổi hành vi sau khi TC gốc được viết. Kỳ vọng gốc ghi trong report Allure và [final-report.md](../../final-report.md).

## 1. Độ phủ theo nền tảng (module AUTH và USER)

| Nền tảng | TC đã tự động | Critical | High |
|---|---:|---:|---:|
${summary.join('\n')}

Android chạy trên emulator ở máy cá nhân, không chạy trên CI.

## 2. Chuỗi truy vết của TC đã tự động

| REQ ID | Yêu cầu | TC ID | Nền tảng | Ưu tiên | Script | Kết quả | Bug |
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

const { outcomes, startedAt, total } = readOutcomes();
const day = startedAt.toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }).replaceAll('/', '-');
writeMatrix(outcomes, startedAt, total, day);
updateTestCaseFiles(outcomes, day);
