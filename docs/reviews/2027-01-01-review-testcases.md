# Review bộ TC: chỗ app lệch Expected của TC gốc (01-01-2027)

Theo đề: **không sửa Expected của bộ TC được cấp, không sửa assert cho xanh**. Các TC dưới đây được tự động hoá đúng Expected gốc. App trả khác nên **Test Result là FAIL (Expected Mismatch)**, chưa log bug vì cần thêm thông tin (**Need More Info**). Trong code, test được khai báo Expected Failure bằng `deviation()` (`src/utils/knownBug.ts`). Nếu app trả đúng Expected gốc thì test đạt thật; trả một kiểu khác nữa thì test đỏ.

- **Priority** lấy từ TC gốc.
- **Outdated TC**: Expected có vẻ đã cũ so với app. **Need Clarification**: cần người phụ trách chốt hành vi đúng.
- Chưa có Severity vì chưa TC nào được xác nhận là bug. TC nào được xác nhận là bug thì mở bug report và gán Severity.

Phân loại và đề xuất là của AI, cần người phụ trách bộ TC xác nhận.

| TC | Priority | Expected Result (TC gốc) | Actual Result | Test Result | Phân loại | Đề xuất |
|---|---|---|---|---|---|---|
| `BK_AUTH_TC_073` | High | 400 `Invalid password.` | 401 `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC: Swagger mô tả hành vi mới |
| `BK_AUTH_TC_074` | High | 404 `User not found.` | 401 `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC: không còn lộ email đã đăng ký |
| `BK_AUTH_TC_081` | High | 400 `Invalid password.` hoặc 422 | 401 `Invalid email or password.` hoặc 422 | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_088` | High | 401, body `{}` | 401, body có `msg` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_089` | High | 401, body `{}` | 401, body có `msg` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_095` | High | 401 `Unauthorized` | 401 `Invalid or expired token` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_097` | High | 401 `User no longer exists` | 401 `Token has been revoked. Please login again.` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_104` | High | 400 `Invalid password.` | 401 `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_114` | High | Menu `Home`, `Profile`, `Settings` | Có thêm `My orders` | FAIL | Outdated TC | Cập nhật TC: chức năng đặt hàng mới |
| `BK_AUTH_TC_122` | High | `Invalid password.` | `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_123` | High | `User not found.` | `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_139` | High | `Invalid password.` | `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_145` | High | Division `Cao Bằng` | Chỉ có `Tỉnh Cao Bằng` | FAIL | Outdated TC | Cập nhật dữ liệu TC. Phần sau bước chọn Division **chưa được kiểm** ở TC này |
| `BK_AUTH_TC_148` | High | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` | FAIL | Need Clarification | Cần chốt câu chữ |
| `BK_AUTH_TC_178` | High | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` | FAIL | Need Clarification | Cần chốt câu chữ |
| `BK_AUTH_TC_182` | High | `Invalid data.` | `Old password is incorrect.` | FAIL | Outdated TC | Cập nhật TC: câu mới rõ hơn |
| `BK_AUTH_TC_185` | High | `Invalid password.` | `Invalid email or password.` | FAIL | Outdated TC | Cập nhật TC |
| `BK_AUTH_TC_188` | High | `Email already exists.` | `Email is already in use.` | FAIL | Need Clarification | Cần chốt câu chữ |
| `BK_USER_TC_076` | High | B sửa được người dùng do A tạo, 200 | 403 | FAIL | Outdated TC | Cập nhật TC: server đã thêm kiểm quyền sở hữu |
| `BK_USER_TC_081` | High | B xoá được người dùng do A tạo, 200 | 403 | FAIL | Outdated TC | Cập nhật TC |
| `BK_USER_TC_153` | Critical | Android: xoá được người dùng khác, bảng `No Data` | Thông báo `You can only delete your own account.`, người dùng vẫn còn | FAIL | Outdated TC | Cập nhật TC: cùng quy tắc quyền sở hữu với `081` |

TC `@KnownBug` đang Open (`BK_AUTH_TC_080`, `131`, `BK_USER_TC_141`, `152`) xem [danh mục bug](../bugs/_book-api/README.md).

## Evidence

`BK_USER_TC_153`: Account A xoá Account B trên app, người dùng vẫn còn trong danh sách.

![Chỉ xoá được tài khoản của chính mình](evidence/TC153_chi_xoa_duoc_chinh_minh.png)

Ảnh của các TC Web và response của các TC API nằm trong report Allure của từng lượt chạy.
