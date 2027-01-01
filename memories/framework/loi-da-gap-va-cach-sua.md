# Lỗi đã gặp và cách sửa

| Hiện tượng | Nguyên nhân | Cách sửa |
|---|---|---|
| Test Web đỏ ngẫu nhiên: 400 `Invalid data.`, đăng nhập 5–6 giây | Mỗi lần vào Dashboard, web gọi 4 API thống kê nặng (`/api/book?limit=1` mất 3,5–5 giây). 5 luồng làm server quá tải | Fixture `lightLoad` trả danh sách rỗng cho các API thống kê và bỏ ảnh bìa sách. Suite Web giảm từ 1,7 xuống 1,1 phút |
| Dọn dữ liệu lỗi 400 | Server lỗi tạm thời trong vài giây | Bước dọn và bước tìm user thử lại bằng `expect().toPass()`. Không áp dụng cho request đang được kiểm |
| Không dọn được user bằng token của A | Server đổi: chỉ tự xoá được chính mình | Đăng nhập từng tài khoản rồi tự xoá |
| Tài khoản khoá không dọn được | Khoá thì không đăng nhập được, mà chỉ chủ mới xoá được | Không tạo tài khoản khoá. Vì vậy chưa làm `BK_AUTH_TC_134` |
| 10 TC API và 10 TC Web đỏ dù app đúng | App đổi sau khi TC được viết (19-09-2026) | Giữ assert Expected gốc, đánh dấu `deviation()`, ghi vào báo cáo review TC |
| `Password` khớp cả `Password Confirmation` | `getByRole` so khớp một phần | `exact: true` |
| Không thấy lỗi trùng email ở My Profile | Lỗi hiện dưới ô, không phải thông báo nổi | Assert `emailError` |
| Android: lượt chạy treo nhiều phút, vài test đỏ | Máy Mac ngủ do gập nắp | Để mở nắp, cắm sạc, chạy bằng `caffeinate -i` |
| Android: không thấy tab sau khi đăng xuất | App về thẳng trang Sign in, không có thanh tab | Đăng nhập tiếp bằng `LoginScreen.submit()` |
| Android: `strict mode violation` khi tìm theo tên | Chữ đang gõ ở ô tìm kiếm trùng tên trong bảng | Dùng `nameInList()` (chỉ `TextView`) |
| Android: không thấy ô Name khi hộp thoại còn lỗi cũ | `hint` của ô kèm câu lỗi | Chờ nút `Save` thay vì ô Name |
| Android: thỉnh thoảng app kẹt ở màn hình khởi động, `Không thấy thẻ "Book management sign in"`, test treo tới hết giờ | Fixture xoá dữ liệu khi app đang mở. Khoảng 1 giây sau Android mới dọn màn hình cũ (logcat: `Destroy timeout of remove-task, attempt to kill`) và giết nhầm tiến trình vừa mở | `resetApp()`: đóng app, chờ `getCurrentPackage()` khác app, rồi mới xoá và mở. Đo qua Appium: trước 5/5 lần có nguy cơ, sau 0/8 |
| Android: `Appium Settings app is not running after 30000ms` | Tắt emulator bằng `adb emu kill` ngay sau khi Appium cài app phụ, hồ sơ cài đặt bị hỏng dở | `adb uninstall` `io.appium.settings`, `io.appium.uiautomator2.server`, `io.appium.uiautomator2.server.test` để Appium cài lại. Tắt máy bằng `adb shell reboot -p` |
