# Lệnh và script

| Lệnh | File | Ghi chú |
|---|---|---|
| `npm test` | `playwright.config.ts` | Ba project: `api`, `web`, `e2e` |
| `npm run rtm` | `src/setup/sync-traceability.ts` | Đọc `reports/results.json`. Chỉ chạy sau khi chạy trọn suite, nếu không RTM thiếu TC |
| `npm run cleanup` | `src/setup/cleanup-cli.ts` | Dọn theo mã học viên, mọi lượt. Đừng chạy khi suite đang chạy |
| `E2E_KEEP_USER=1 npm run test:e2e` | `base.fixture.ts` | Giữ user cho bước Android, ghi `reports/e2e-user-created.json` |
| Lệnh Claude | `.claude/commands/` | `/add-test`, `/run-and-triage`, `/create-bug` |

Chạy một TC: `npx playwright test -g TC_131`.
