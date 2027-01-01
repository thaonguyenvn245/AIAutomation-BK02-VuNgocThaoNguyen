# Nguồn gốc và lịch sử

- **31-12-2026**: kiểm kê bộ TC được cấp, dựng khung Playwright, viết 66 test API, 52 test Web, 1 luồng E2E.
- **01-01-2027**: đổi tiền tố `BK02_HV_` sang `BK02_Nguyen01_` / `BK02_Nguyen02_`, rồi rút gọn: tên là `Nguyen01_a` / `Nguyen02_b`, chỉ email mang mã chống trùng. Test nào tìm theo tên thì phải đặt tên riêng; tái cấu trúc theo yêu cầu nộp bài.
- **01-01-2027**: đổi tên repo, thêm Android (17 TC, sau bổ sung `152`, `153` thành 19) và E2E ba nền tảng, danh sách chọn TC, review code, ghi chú bảo trì.

## Quyết định còn hiệu lực

| Quyết định | Lý do |
|---|---|
| Tiền tố riêng cho từng lượt chạy (`BK02_RUN_ID`) | Máy cá nhân và CI chạy cùng lúc không dọn nhầm của nhau |
| Dọn bằng cách đăng nhập chính tài khoản đó | Server chỉ cho tự xoá mình, người khác nhận 403 |
| Client API không giữ trạng thái | Cookie, token chỉ gửi khi test truyền vào |
| `knownBug()` chỉ gọi `test.fail()` khi đúng triệu chứng | Lỗi hết thì test phải đạt thật; hỏng kiểu khác vẫn đỏ |
| Tag, severity, mô tả đọc từ file TC | Không lệch với bộ TC, và không thể đặt mã TC không có thật |
| `BK02_OWN_xx`, `BK02_E2E_01` đã bỏ | Đề cấm tự đặt mã. Test quyền sở hữu gắn về `BK_USER_TC_076`, `081`, `098`, `101`, `102` và `BK_AUTH_TC_071` |
