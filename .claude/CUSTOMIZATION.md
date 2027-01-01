# Đã chỉnh gì so với bộ Testing Skills

Bộ kit gốc phục vụ nhiều stack (Playwright, Selenium, Appium, Java, Python) với 7 rules, 44 commands và 23 skills. Repo này không chép nguyên, chỉ giữ phần dùng cho Playwright TypeScript và viết lại theo hệ thống Book.

| Kit gốc | Trong repo | Thay đổi |
|---|---|---|
| `automation_rules.md` | [rules/automation_rules.md](rules/automation_rules.md) | Bỏ phần Java. Thêm quy ước fixture `data`, `expectResponse`, giới hạn 3 luồng cho API |
| `locator_strategy.md` | [rules/locator_strategy.md](rules/locator_strategy.md) | Đưa `getByRole` lên đầu theo đề. Thêm ghi chú `exact: true` và các `data-testid` có thật của Book |
| `playwright_rules.md` | [rules/playwright_rules.md](rules/playwright_rules.md) | Bỏ phần cấu hình MCP (nằm ở `.mcp.json`). Thêm `retries: 0`, `waitForApi`, cách xử lý toast |
| `reporting_rules.md` | [rules/reporting_rules.md](rules/reporting_rules.md) | Metadata lấy tự động từ file TC. Thêm quy định che token vì report CI là công khai |
| `appium_rules.md` | [rules/appium_rules.md](rules/appium_rules.md) | Bỏ iOS, Flutter, Java. Viết theo app Hybrid Capacitor và những gì khảo sát được. Khảo sát bằng Appium MCP: [biên bản](../docs/mobile-survey-appium-mcp.md) |
| `selenium_rules.md`, `design_compare_rules.md` | — | Bỏ, không dùng |
| `generate-automation-from-testcases` | [commands/add-test.md](commands/add-test.md) | Rút gọn, bắt buộc kiểm hành vi thật trước khi viết |
| `run-and-fix-tests`, `analyze-flaky-tests` | [commands/run-and-triage.md](commands/run-and-triage.md) | Gộp một lệnh, thêm loại "server quá tải" |
| `create-bug-report` | [commands/create-bug.md](commands/create-bug.md) | Nối với `knownBug.ts` |
| `.mcp.json` | [.mcp.json](../.mcp.json) | Giữ `playwright` và `appium-mcp`, cố định phiên bản. Viewport 1920×1080 như test, output vào `reports/`. Bỏ `playwright-mobile` và file cấu hình riêng |
| `skills-qa-automation-engineer` | [skills/book-playwright](skills/book-playwright/SKILL.md) | Khuôn test riêng của repo |
