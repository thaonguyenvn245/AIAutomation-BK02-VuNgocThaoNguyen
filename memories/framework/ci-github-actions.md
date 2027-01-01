# CI GitHub Actions

File `.github/workflows/playwright.yml`: chạy khi push, pull request vào `main`, chạy tay, và 08:00 thứ Hai hằng tuần.

- `concurrency: book-demo` để các lượt xếp hàng, không dồn tải lên demo.
- Số luồng: biến repo `WORKERS`, mặc định 5.
- Secrets `TEST_USER_PASSWORD`, `TEST_USER_NEW_PASSWORD` không bắt buộc. Để trống thì `env.config.ts` tự sinh.
- Secrets `USER_A_EMAIL`, `USER_B_EMAIL`: hai tài khoản cố định, bước dọn bỏ qua chúng. Test không đăng nhập bằng hai tài khoản này nên CI không nhận mật khẩu của chúng.
- Artifact `reports` giữ 30 ngày, không gồm trace (`test-artifacts`) vì trace chứa header và cookie.
- macOS không phân biệt hoa thường tên file, Linux thì có. Đổi tên kiểu `authClient.ts` → `AuthClient.ts` phải làm bằng `git mv`, nếu không CI báo không tìm thấy module.
