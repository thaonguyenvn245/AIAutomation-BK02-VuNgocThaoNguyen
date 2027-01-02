# Review bộ TC: chỗ app lệch Expected của TC gốc

Lập ngày 01-01-2027, **kết luận từng TC ngày 02-01-2027**.

Theo đề: **không sửa Expected của bộ TC được cấp, không sửa assert cho xanh**. 21 TC dưới đây được tự động hoá đúng Expected gốc, và app trả khác nên Test Result là **FAIL**.

## Kết luận

| Kết luận | Số TC | Xử lý |
|---|---:|---|
| **Outdated TC**: Expected đã cũ, app làm đúng theo quy định mới | 20 | Ghi FAIL (Outdated TC). Đề xuất cập nhật Expected theo cột Actual Result |
| **Bug**: app sai so với requirement | 1 (`BK_AUTH_TC_188`) | Đã mở [bug report](../bugs/_book-api/auth/web/BUG_auth_1798900098_TC188.md), Status New, ghi FAIL (Known Issue) |
| Chưa kết luận | 0 | |

**Cách kết luận:** so Expected gốc với requirement, với [Swagger](https://book.anhtester.com/swagger) đọc ngày 02-01-2027, và với app đang chạy. Kết luận do AI lập. Việc sửa bộ TC gốc thuộc về người phụ trách bộ TC, nên bài không tự sửa.

Trong code, 20 TC này dùng `deviation()` (`src/utils/knownBug.ts`): app trả đúng hành vi ghi ở cột Actual Result thì là lỗi dự kiến, trả kiểu khác thì test đỏ.

## 20 TC Outdated

| TC | Priority | Expected Result (TC gốc) | Actual Result | Test Result | Kết luận | Căn cứ |
|---|---|---|---|---|---|---|
| `BK_AUTH_TC_073` | High | 400 `Invalid password.` | 401 `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_074` | High | 404 `User not found.` | 401 `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_081` | High | 400 `Invalid password.` hoặc 422 | 401 `Invalid email or password.` hoặc 422 | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_088` | High | 401, body `{}` | 401, body có `msg` | FAIL | Outdated TC | Swagger `DELETE /api/logout`: schema của 401 bắt buộc có `msg`, nên body không thể là `{}` |
| `BK_AUTH_TC_089` | High | 401, body `{}` | 401, body có `msg` | FAIL | Outdated TC | Swagger `DELETE /api/logout`: schema của 401 bắt buộc có `msg`, nên body không thể là `{}` |
| `BK_AUTH_TC_095` | High | 401 `Unauthorized` | 401 `Invalid or expired token` | FAIL | Outdated TC | Swagger `GET /api/me`: token hết hạn hoặc bị thu hồi trả 401 kèm `msg`. Swagger không ghi câu chữ; phần chính (401, không lộ dữ liệu) vẫn đúng |
| `BK_AUTH_TC_097` | High | 401 `User no longer exists` | 401 `Token has been revoked. Please login again.` | FAIL | Outdated TC | Swagger `DELETE /api/user/{id}`: tự xoá xong thì mọi phiên bị huỷ, token trả 401. Swagger không ghi câu chữ; phần chính (401) vẫn đúng |
| `BK_AUTH_TC_104` | High | 400 `Invalid password.` | 401 `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_114` | High | Menu `Home`, `Profile`, `Settings` | Có thêm `My orders` | FAIL | Outdated TC | Chức năng mới: Swagger đã có nhóm `/api/order`, menu có thêm `My orders` |
| `BK_AUTH_TC_122` | High | `Invalid password.` | `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_123` | High | `User not found.` | `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_139` | High | `Invalid password.` | `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_AUTH_TC_145` | High | Division `Cao Bằng` | Chỉ có `Tỉnh Cao Bằng` | FAIL | Outdated TC | Dữ liệu địa chỉ đổi tên thành `Tỉnh Cao Bằng`. Phần còn lại của TC (ghép địa chỉ, tách lại ở My Profile, Phone) đã kiểm và **đúng** |
| `BK_AUTH_TC_148` | High | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` | FAIL | Outdated TC | Requirement (`REQ-BK-AUTH-68`) chỉ quy định ô **trống**, biến thể này đạt. Câu cho trường hợp chỉ có khoảng trắng là giả định của TC (`ASM-BK-AUTH-03`, chưa có evidence). App vẫn chặn đúng |
| `BK_AUTH_TC_178` | High | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` | FAIL | Outdated TC | Như `148`: `REQ-BK-AUTH-105` chỉ quy định ô **trống**, biến thể này đạt. App vẫn chặn đúng khoảng trắng |
| `BK_AUTH_TC_182` | High | `Invalid data.` | `Old password is incorrect.` | FAIL | Outdated TC | Swagger `PATCH /api/profile`: `password_old` sai trả 400, không còn là 422 `Invalid data.`. Mật khẩu vẫn không bị đổi, đúng yêu cầu |
| `BK_AUTH_TC_185` | High | `Invalid password.` | `Invalid email or password.` | FAIL | Outdated TC | Swagger `POST /api/login`: sai email và sai mật khẩu đều trả 401 `Invalid email or password.` |
| `BK_USER_TC_076` | High | B sửa được người dùng do A tạo, 200 | 403 | FAIL | Outdated TC | Swagger `PATCH /api/user/{id}`: chỉ sửa được tài khoản của mình, người khác trả 403. Khác với quyết định cũ `AMB-BK-01` |
| `BK_USER_TC_081` | High | B xoá được người dùng do A tạo, 200 | 403 | FAIL | Outdated TC | Swagger `DELETE /api/user/{id}`: chỉ xoá được tài khoản của mình, người khác trả 403. Khác với quyết định cũ `AMB-BK-01` |
| `BK_USER_TC_153` | Critical | Android: xoá được người dùng khác, bảng `No Data` | Thông báo `You can only delete your own account.`, người dùng vẫn còn | FAIL | Outdated TC | Cùng quy tắc với `081`, thấy trên Android |

Mức chắc chắn thấp hơn ở `095`, `097`, `148`, `178`: hành vi đúng, nhưng không có tài liệu nào ghi câu thông báo mới.

Các bug chưa sửa (`BK_AUTH_TC_080`, `131`, `188`, `BK_USER_TC_141`, `152`) xem [danh mục bug](../bugs/_book-api/README.md).

## Evidence

`BK_USER_TC_153`: Account A xoá Account B trên app, người dùng vẫn còn trong danh sách.

![Chỉ xoá được tài khoản của chính mình](evidence/TC153_chi_xoa_duoc_chinh_minh.png)

Ảnh của các TC Web và response của các TC API nằm trong Allure Report của từng lượt chạy.
