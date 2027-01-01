# Lệnh và script

| Lệnh | File | Ghi chú |
|---|---|---|
| `npm test` | `playwright.config.ts` | Ba project không cần thiết bị: `api`, `web`, `e2e`. CI chạy lệnh này |
| `npm run test:mobile` | `mobile.fixture.ts` | Android và E2E ba nền tảng. Cần emulator |
| `npm run test:all` | | Tất cả. Dùng trước khi chạy `npm run rtm` |
| `npm run rtm` | `src/setup/sync-traceability.ts` | Đọc `reports/results.json`. Chỉ chạy sau khi chạy trọn suite, nếu không RTM thiếu TC |
| `npm run cleanup` | `src/setup/cleanup-cli.ts` | Dọn theo mã học viên, mọi lượt. Đừng chạy khi suite đang chạy |
| Playwright MCP | `.mcp.json` | Chỉ để khảo sát web, test không dùng. Cần Google Chrome. Thêm 01-01-2027, sau khi viết xong script |
| Appium MCP | `.mcp.json` | Chỉ để khảo sát app, test không dùng. Cần `ANDROID_HOME` và emulator đang chạy |
| Lệnh Claude | `.claude/commands/` | `/add-test`, `/run-and-triage`, `/create-bug` |

Chạy một TC: `npx playwright test -g TC_131`.
