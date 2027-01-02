# BK02 - Kiểm thử tự động AnhTester Book

**RULE: luôn đọc `memories/MEMORY.md` trước khi làm bất cứ việc gì**, rồi mở đúng file mà bảng ở đó chỉ tới.

## Dự án
Playwright + TypeScript cho API, Web; Appium (WebdriverIO) cho Android; E2E ba nền tảng của `https://book.anhtester.com`. Đây là **production dùng chung**.

## Lệnh
| Việc | Lệnh |
|---|---|
| API + Web + E2E, không cần thiết bị | `npm test` |
| Android và E2E ba nền tảng, cần emulator | `npm run test:mobile` |
| Tất cả | `npm run test:all` |
| Một nhóm | `npm run test:api` · `test:web` · `test:e2e` · `test:smoke` |
| Kiểm kiểu | `npm run typecheck` |
| Mở Allure Report | `npm run report` |
| Cập nhật RTM và cột Automation Script | `npm run rtm` (sau `npm run test:all`) |
| Kiểm / dọn dữ liệu sót | `npm run cleanup -- --check` · `npm run cleanup` |

## Luật bắt buộc
1. Mỗi test gắn TC ID có thật bằng `tc('BK_…', 'tiêu đề')`. Không tự đặt mã, không sửa nội dung TC gốc.
2. Không sửa assert để test xanh. TC `@KnownBug` dùng `knownBug()` và có file trong `docs/bugs/_book-api/`.
3. App trả khác Expected gốc: vẫn assert đúng Expected gốc, đánh dấu bằng `deviation()` và ghi căn cứ vào `docs/reviews/2027-01-01-review-testcases.md`. Nếu app trái requirement thì là bug: dùng `knownBug()`.
4. Chỉ tạo, sửa, xoá dữ liệu mang `Nguyen01_` (A) hoặc `Nguyen02_` (B). Không đụng hai tài khoản cố định `Nguyen01`, `Nguyen02` và `user@example.com`.
5. Không hard sleep, không retry test, không skip mà không ghi lý do.
6. Không ghi mật khẩu, token vào code, log, report hay `memories/`. Giá trị nằm ở `.env`.

Chi tiết: `.claude/rules/`.
