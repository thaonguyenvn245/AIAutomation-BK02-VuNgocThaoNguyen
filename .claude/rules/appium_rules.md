# Quy tắc Appium (app Book, Hybrid Capacitor)

- Chỉ dùng context `NATIVE_APP`.
- **Locator**: accessibility id nếu có → `UiSelector` theo `text` hoặc `resourceId` ổn định (`add-filter`, `dialog-delete-cancel`) → XPath theo thuộc tính.
  - Ô nhập trong hộp thoại phải dùng XPath `@hint`: `UiSelector` không lọc được theo `hint`, `resource-id` tự sinh, còn `instance(n)` đổi khi cuộn.
  - Nút ⋮ không có nhãn: tìm theo dòng chứa email.
- **Chờ** bằng `waitForDisplayed` hoặc `waitUntil`. Cấm `driver.pause()`. App tải chậm nên thời hạn mặc định là 20 giây.
- Mỗi test một phiên Appium và app được xoá dữ liệu trước khi chạy, nên luôn bắt đầu ở vai trò khách. Xoá dữ liệu phải qua `resetApp()`, không gọi `clearApp` khi app đang mở. Nhờ vậy lỗi dính form (`REQ-BK-USER-124`) không lây sang test khác.
- Số luồng mobile bằng số thiết bị, hiện là 1.
- Toast không có trong cây phần tử. Kiểm kết quả qua danh sách, ảnh cuối test là bằng chứng phụ.
- Danh sách User chứa dữ liệu người thật: tìm theo email test trước khi kết thúc test để ảnh cuối không chụp người khác.
