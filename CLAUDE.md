# BK02 - Kiểm thử tự động AnhTester Book

**RULE: luôn đọc `memories/MEMORY.md` trước khi làm bất cứ việc gì**, rồi mở đúng file mà bảng ở đó chỉ tới.

## Dự án
Playwright + TypeScript cho API, Web và E2E của `https://book.anhtester.com`. Đây là **production dùng chung**. Phần Android chưa làm.

## Lệnh
| Việc | Lệnh |
|---|---|
| Chạy tất cả | `npm test` |
| Một nhóm | `npm run test:api` · `test:web` · `test:e2e` · `test:smoke` |
| Kiểm kiểu | `npm run typecheck` |
| Mở Allure | `npm run report` |
| Cập nhật RTM và cột Automation Script | `npm run rtm` (sau khi chạy trọn suite) |
| Kiểm / dọn dữ liệu sót | `npm run cleanup -- --check` · `npm run cleanup` |

## Luật bắt buộc
1. Mỗi test gắn TC ID có thật bằng `tc('BK_…', 'tiêu đề')`. Không tự đặt mã, không sửa nội dung TC gốc.
2. Không sửa assert để test xanh. TC `@KnownBug` dùng `knownBug()` và có file trong `docs/bugs/_book-api/`.
3. Ứng dụng đổi hành vi có căn cứ (spec) thì dùng `specChanged()` để ghi lại kỳ vọng gốc.
4. Chỉ tạo, sửa, xoá dữ liệu mang `BK02_Nguyen01_` (A) hoặc `BK02_Nguyen02_` (B). Không đụng `user@example.com`.
5. Không hard sleep, không retry test, không skip mà không ghi lý do.
6. Không ghi mật khẩu, token vào code, log, report hay `memories/`. Giá trị nằm ở `.env`.

Chi tiết: `.claude/rules/`.
