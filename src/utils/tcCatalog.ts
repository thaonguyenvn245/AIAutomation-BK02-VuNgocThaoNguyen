import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT_DIR } from './env.config';

export interface TestCase {
  id: string;
  reqs: string[];
  module: string;
  scenario: string;
  expected: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  tags: string[];
  platform: 'API' | 'Web' | 'Android';
  file: string;
}

/** Các file chứa dòng TC, không gồm summary và báo cáo review. */
export const TC_FILES = ['docs/testcases/_book-api/**/parts/*.md', 'docs/testcases/_book-api/**/test_cases_*.md'];

/** Tách ô của một dòng bảng Markdown, bỏ qua dấu | đã escape. */
export function splitRow(line: string): string[] {
  return line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim());
}

function load(): Map<string, TestCase> {
  const catalog = new Map<string, TestCase>();
  for (const file of globSync(TC_FILES, { cwd: ROOT_DIR })) {
    const platform = file.includes('/api/') ? 'API' : file.includes('/web/') ? 'Web' : 'Android';
    let header: string[] = [];
    for (const line of readFileSync(path.join(ROOT_DIR, file), 'utf8').split('\n')) {
      if (line.startsWith('| TC ID | REQ ID |')) header = splitRow(line);
      if (!/^\| BK_\w+_TC_\d+ \|/.test(line) || !header.includes('Test Scenario')) continue;
      const cells = splitRow(line);
      const cell = (name: string) => cells[header.indexOf(name)] ?? '';
      catalog.set(cell('TC ID'), {
        id: cell('TC ID'),
        reqs: cell('REQ ID').split(',').map((req) => req.trim()),
        module: cell('Module'),
        scenario: cell('Test Scenario'),
        expected: cell('Expected Result'),
        priority: cell('Priority') as TestCase['priority'],
        tags: cell('Tags').split(',').map((tag) => tag.trim()).filter(Boolean),
        platform,
        file,
      });
    }
  }
  return catalog;
}

/** Bộ TC Book được cấp, đọc trực tiếp từ docs/testcases/_book-api/. */
export const tcCatalog = load();

/** DEMO-AMB-2509 chốt hai TC này là lỗi F-19, nhưng file TC gốc vẫn ghi @PendingAMB. */
const EXTRA_TAGS: Record<string, string[]> = {
  BK_AUTH_TC_062: ['@KnownBug'],
  BK_AUTH_TC_075: ['@KnownBug'],
};

/**
 * Tiêu đề và tag của test, lấy từ TC gốc. Dùng: test(...tc('BK_AUTH_TC_059', 'Đăng ký…'), async () => {}).
 * Mã không có trong bộ TC được cấp sẽ báo lỗi ngay khi nạp file, nên không thể tự đặt mã mới.
 */
export function tc(ids: string | string[], title: string): [string, { tag: string[] }] {
  const cases = [ids].flat().map((id) => {
    const testCase = tcCatalog.get(id);
    if (!testCase) throw new Error(`${id} không có trong docs/testcases/_book-api`);
    return testCase;
  });
  const tags = new Set(cases.flatMap(({ id, tags, priority }) => [...tags, `@${priority}`, ...(EXTRA_TAGS[id] ?? [])]));
  return [`${cases.map(({ id }) => `[${id}]`).join('')} ${title}`, { tag: [...tags] }];
}
