# Lỗi đã gặp và cách sửa

| Hiện tượng | Nguyên nhân | Cách sửa |
|---|---|---|
| Test Web đỏ ngẫu nhiên: 400 `Invalid data.`, đăng nhập 5–6 giây | Mỗi lần vào Dashboard, web gọi 4 API thống kê nặng (`/api/book?limit=1` mất 3,5–5 giây). 5 luồng làm server quá tải | Fixture `lightLoad` trả danh sách rỗng cho các API thống kê và bỏ ảnh bìa sách. Suite Web giảm từ 1,7 xuống 1,1 phút |
| Dọn dữ liệu lỗi 400 | Server lỗi tạm thời trong vài giây | Bước dọn và bước tìm user thử lại bằng `expect().toPass()`. Không áp dụng cho request đang được kiểm |
| Không dọn được user bằng token của A | Server đổi: chỉ tự xoá được chính mình | Đăng nhập từng tài khoản rồi tự xoá |
| Tài khoản khoá không dọn được | Khoá thì không đăng nhập được, mà chỉ chủ mới xoá được | Không tạo tài khoản khoá. Vì vậy chưa làm `BK_AUTH_TC_134` |
| 10 TC API và 10 TC Web đỏ dù app đúng | App đổi sau khi TC được viết (19-09-2026) | `specChanged()`, danh sách ở `docs/final-report.md` |
| `Password` khớp cả `Password Confirmation` | `getByRole` so khớp một phần | `exact: true` |
| Không thấy lỗi trùng email ở My Profile | Lỗi hiện dưới ô, không phải thông báo nổi | Assert `emailError` |
