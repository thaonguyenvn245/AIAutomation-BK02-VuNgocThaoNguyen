# App Book trên Android

**Chưa có code và chưa chạy lần nào.** Kế hoạch: [docs/android-appium-plan.md](../../docs/android-appium-plan.md).

Cần nhớ khi bắt đầu:
- App Hybrid Capacitor, chỉ thấy context `NATIVE_APP`. Dùng accessibility id và UiSelector; `data-testid` của web không dùng được.
- Khởi động lại app trước mỗi TC mở hộp thoại vì lỗi cũ còn dính (`REQ-BK-USER-124`).
- Sửa và khoá user đang lỗi theo tài liệu (`REQ-BK-USER-129`), thêm user chưa kiểm chứng.
- Server nay chỉ cho tự sửa, tự xoá chính mình, nên `BK_USER_TC_152`, `153`, `155` không đạt được theo dữ liệu gốc.
