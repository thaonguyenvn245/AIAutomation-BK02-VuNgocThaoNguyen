# App Book trên Android

Khảo sát và chạy thật ngày 01-01-2027: emulator `BK02_API_34` (Android 14, 1080×2400), app `com.anhtester.book` 1.0, Appium cài trong project.

## Cây phần tử
- App Hybrid Capacitor. Máy này thấy cả context `WEBVIEW_com.anhtester.book`, nhưng test chỉ dùng `NATIVE_APP`.
- `content-desc` gần như trống. Chữ nằm ở `text`. Nút phân trang có text `Go to page 2`, `Go to next page`.
- Ô nhập có `hint` ổn định (`Name`, `Email`, `Password Confirmation`, `Search user (…)`). `UiSelector` không lọc được theo `hint` nên dùng XPath thuộc tính.
- `resource-id` dạng `_r_xx_` tự sinh, đổi mỗi lần. Dùng được: `add-filter`, `clear-filter`, `remove`, `dialog-delete-cancel`, `dialog-delete-action`, `address-division`, `address-ward`, `address`.
- Phần tử ngoài màn hình không có trong cây, phải vuốt tới (`swipeUntil`).
- Toast không có trong cây. Kiểm qua danh sách hoặc API.

- Kiểm lại bằng Appium MCP: 26 locator đều đúng, xem [biên bản](../../docs/mobile-survey-appium-mcp.md).

## Hành vi
- **Thêm user chạy được**: hộp thoại đóng, danh sách có user mới, đăng nhập được bằng tài khoản đó. Tài liệu gốc ghi chưa kiểm chứng.
- Sửa hoặc xoá tài khoản người khác không có tác dụng. Server trả 403 cho cả hai theo quy tắc mới, nên không kết luận được `REQ-BK-USER-129` đã sửa hay chưa.
- `setValue` của Appium kích hoạt được tìm kiếm và lọc, không cần gõ từng phím.

## Chạy
- Bật emulator trước, rồi `npm run test:mobile`. Appium server tự khởi động nếu chưa có.
- Mỗi test xoá dữ liệu app và đăng nhập lại, mất khoảng 12–25 giây.
