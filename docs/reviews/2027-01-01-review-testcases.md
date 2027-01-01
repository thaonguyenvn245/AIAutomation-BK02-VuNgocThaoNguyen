# Review bộ TC: chỗ app lệch Expected của TC gốc (01-01-2027)

Theo đề: **không sửa Expected của bộ TC được cấp, không sửa assert cho xanh**. Các TC dưới đây được tự động hoá đúng Expected gốc. App trả khác nên test được đánh dấu lỗi dự kiến (`deviation()` trong `src/utils/knownBug.ts`) và **không tính vào pass rate**. Nếu app trả đúng Expected gốc thì test đạt thật; trả một kiểu khác nữa thì test đỏ.

Đánh giá ở cột cuối là đề xuất của AI, cần người phụ trách bộ TC xác nhận.

| TC | Expected gốc | App trả hiện nay | Đề xuất |
|---|---|---|---|
| `BK_AUTH_TC_073` | 400 `Invalid password.` | 401 `Invalid email or password.` | Cập nhật TC: Swagger mô tả hành vi mới |
| `BK_AUTH_TC_074` | 404 `User not found.` | 401 `Invalid email or password.` | Cập nhật TC: không còn lộ email đã đăng ký |
| `BK_AUTH_TC_081` | 400 `Invalid password.` hoặc 422 | 401 `Invalid email or password.` hoặc 422 | Cập nhật TC |
| `BK_AUTH_TC_088` | 401, body `{}` | 401, body có `msg` | Cập nhật TC |
| `BK_AUTH_TC_089` | 401, body `{}` | 401, body có `msg` | Cập nhật TC |
| `BK_AUTH_TC_095` | 401 `Unauthorized` | 401 `Invalid or expired token` | Cập nhật TC |
| `BK_AUTH_TC_097` | 401 `User no longer exists` | 401 `Token has been revoked. Please login again.` | Cập nhật TC |
| `BK_AUTH_TC_104` | 400 `Invalid password.` | 401 `Invalid email or password.` | Cập nhật TC |
| `BK_AUTH_TC_114` | Menu `Home`, `Profile`, `Settings` | Có thêm `My orders` | Cập nhật TC: chức năng đặt hàng mới |
| `BK_AUTH_TC_122` | `Invalid password.` | `Invalid email or password.` | Cập nhật TC |
| `BK_AUTH_TC_123` | `User not found.` | `Invalid email or password.` | Cập nhật TC |
| `BK_AUTH_TC_139` | `Invalid password.` | `Invalid email or password.` | Cập nhật TC |
| `BK_AUTH_TC_145` | Division `Cao Bằng` | Chỉ có `Tỉnh Cao Bằng` | Cập nhật dữ liệu TC. Phần sau bước chọn Division **chưa được kiểm** ở TC này |
| `BK_AUTH_TC_148` | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` | Cần chốt câu chữ |
| `BK_AUTH_TC_178` | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` | Cần chốt câu chữ |
| `BK_AUTH_TC_182` | `Invalid data.` | `Old password is incorrect.` | Cập nhật TC: câu mới rõ hơn |
| `BK_AUTH_TC_185` | `Invalid password.` | `Invalid email or password.` | Cập nhật TC |
| `BK_AUTH_TC_188` | `Email already exists.` | `Email is already in use.` | Cần chốt câu chữ |
| `BK_USER_TC_076` | B sửa được người dùng do A tạo, 200 | 403 | Cập nhật TC: server đã thêm kiểm quyền sở hữu |
| `BK_USER_TC_081` | B xoá được người dùng do A tạo, 200 | 403 | Cập nhật TC |

TC `@KnownBug` đang còn lỗi (`BK_AUTH_TC_080`, `131`, `BK_USER_TC_141`) xem [danh mục bug](../bugs/_book-api/README.md).
