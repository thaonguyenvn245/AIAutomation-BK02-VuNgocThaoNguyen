# Quy tắc Playwright

- Cấm `waitForTimeout` và `setTimeout`. Chờ bằng assertion tự chờ, `waitForURL`, `waitForResponse`, hoặc `expect(...).toPass()`.
- Thông báo nổi tự đóng sau vài giây: assert ngay sau thao tác.
- Thao tác gọi qua `click`, `type`, `navigate`… của `BasePage` để có log và step. Ô mật khẩu truyền `secret: true`.
- Muốn bắt response thì dùng `waitForApi()`, nó đăng ký chờ trước khi bấm.
- `retries: 0`. Test chập chờn thì tìm nguyên nhân trong trace, không bật retry.
