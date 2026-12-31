# Hệ thống Book

`https://book.anhtester.com` · Swagger `/swagger`, bản JSON `/swagger/json`. Production dùng chung, không có môi trường test riêng.

## API
- Token gửi qua `Authorization: Bearer`. Cookie `accessToken` không được endpoint nào đọc. `refetch-token` chỉ đọc cookie `refetchToken`.
- Đăng nhập sai email hay sai mật khẩu đều trả 401 `Invalid email or password.`
- Đổi email hoặc mật khẩu thì mọi phiên bị thu hồi (`requireLogin: true`). Đăng xuất chỉ thu hồi phiên hiện tại.
- `PATCH`, `DELETE /api/user/{id}`: chỉ chủ tài khoản, người khác nhận 403.
- `GET /api/user` công khai, có email và điện thoại của người thật. Luôn lọc theo tiền tố, không chép kết quả vào báo cáo.
- Name 1–191 ký tự, mật khẩu từ 6 ký tự.

## Web
- Token nằm ở `localStorage['accessToken']` và cookie `accessToken`.
- Không có trang đổi mật khẩu riêng, nằm trong My Profile.
- Chưa chọn Division thì Ward và Address bị khoá. Tên tỉnh có tiền tố: `Tỉnh Cao Bằng`.
