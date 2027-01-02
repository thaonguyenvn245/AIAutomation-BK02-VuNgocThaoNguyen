# Evidence Android

Ảnh màn hình cuối của 26 test Android, do framework tự chụp trong lượt chạy đủ bộ thứ hai, bắt đầu 22:09 ngày 01-01-2027 (máy ảo Android 14, app Book 1.0). Ảnh để ở đây vì CI không chạy Android.

- **Kết quả:** 23 PASS, 2 FAIL (Known Issue), 1 FAIL (Pending Review).
- Tài khoản trong ảnh là tài khoản test tự tạo, đã xoá sau khi chạy.
- Evidence của API, Web và E2E API → Web: tải artifact `reports` ở [tab Actions](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions), giữ 30 ngày.

| TC | Nội dung | Test Result | Ảnh | Liên quan |
|---|---|---|---|---|
| E2E: `BK_AUTH_TC_059`, `BK_AUTH_TC_112`, `BK_AUTH_TC_174`, `BK_USER_TC_121`, `BK_USER_TC_116` | Đăng ký qua API, cập nhật hồ sơ trên Web, tìm và xem đúng dữ liệu đó trên Android | PASS | [E2E_API_Web_Android.png](E2E_API_Web_Android.png) |  |
| `BK_USER_TC_108` | Tab User hiển thị đủ thành phần khi đã đăng nhập | PASS | [TC_108.png](TC_108.png) |  |
| `BK_USER_TC_116` | Update user điền sẵn dữ liệu hiện tại, mật khẩu trống và không bắt buộc | PASS | [TC_116.png](TC_116.png) |  |
| `BK_USER_TC_121` | Tìm theo email, một phần email, tên, số điện thoại; rời tab thì ô tìm kiếm trống lại | PASS | [TC_121.png](TC_121.png) |  |
| `BK_USER_TC_130` | Điều kiện lọc Email Contains (∈) tự áp dụng khi nhập Value | PASS | [TC_130_1.png](TC_130_1.png) |  |
| `BK_USER_TC_130` | Điều kiện lọc Email Starts with (→) tự áp dụng khi nhập Value | PASS | [TC_130_2.png](TC_130_2.png) |  |
| `BK_USER_TC_130` | Điều kiện lọc Email Equals (=) tự áp dụng khi nhập Value | PASS | [TC_130_3.png](TC_130_3.png) |  |
| `BK_USER_TC_134` | Add user: bỏ trống Name thì bị chặn ngay trên app | PASS | [TC_134.png](TC_134.png) |  |
| `BK_USER_TC_135` | Add user: bỏ trống Email thì bị chặn ngay trên app | PASS | [TC_135.png](TC_135.png) |  |
| `BK_USER_TC_136` | Add user: bỏ trống Password thì bị chặn ngay trên app | PASS | [TC_136.png](TC_136.png) |  |
| `BK_USER_TC_140` | Add user: Email sai định dạng bị chặn ngay trên app: khong-phai-email | PASS | [TC_140_1.png](TC_140_1.png) |  |
| `BK_USER_TC_140` | Add user: Email sai định dạng bị chặn ngay trên app: auto_mobile@ | PASS | [TC_140_2.png](TC_140_2.png) |  |
| `BK_USER_TC_140` | Add user: Email sai định dạng bị chặn ngay trên app: @auto.test | PASS | [TC_140_3.png](TC_140_3.png) |  |
| `BK_USER_TC_140` | Add user: Email sai định dạng bị chặn ngay trên app: auto@mobile@auto.test | PASS | [TC_140_4.png](TC_140_4.png) |  |
| `BK_USER_TC_141` | Mở lại Add user thì không còn lỗi của lần trước | FAIL (Known Issue) | [TC_141.png](TC_141.png) | [Bug report](../../bugs/_book-api/user/mobile/BUG_user_1798740004_TC141.md) |
| `BK_USER_TC_144` | Dòng của chính mình: Edit và Delete bị khoá | PASS | [TC_144.png](TC_144.png) |  |
| `BK_USER_TC_145` | Dòng của người dùng khác: Edit và Delete dùng được | PASS | [TC_145.png](TC_145.png) |  |
| `BK_USER_TC_150` | Khách chưa đăng nhập vẫn xem được danh sách người dùng | PASS | [TC_150.png](TC_150.png) |  |
| `BK_USER_TC_151` | Khách không thấy nút New user và nút ⋮ | PASS | [TC_151.png](TC_151.png) |  |
| `BK_USER_TC_152` | Update user lưu thay đổi Name thành công trên Android | FAIL (Known Issue) | [TC_152.png](TC_152.png) | [Bug report](../../bugs/_book-api/user/mobile/BUG_user_1798740005_TC152.md) |
| `BK_USER_TC_153` | Xoá người dùng sau khi xác nhận: người dùng biến mất khỏi danh sách | FAIL (Pending Review) | [TC_153.png](TC_153.png) | [Báo cáo review](../../reviews/2027-01-01-review-testcases.md) |
| `BK_USER_TC_157` | Add user: mật khẩu xác nhận khác mật khẩu bị chặn | PASS | [TC_157.png](TC_157.png) |  |
| `BK_USER_TC_158` | Add user với email đã tồn tại bị từ chối: đúng email đã có | PASS | [TC_158_1.png](TC_158_1.png) |  |
| `BK_USER_TC_158` | Add user với email đã tồn tại bị từ chối: viết HOA | PASS | [TC_158_2.png](TC_158_2.png) |  |
| `BK_USER_TC_159` | Tạo người dùng mới thành công bằng Add user | PASS | [TC_159.png](TC_159.png) |  |
| `BK_USER_TC_160` | Tài khoản vừa tạo bằng Add user đăng nhập được trên app | PASS | [TC_160.png](TC_160.png) |  |

Ảnh chụp ở cuối test nên thông báo nổi có thể đã tắt. Với TC 152 và 153, ảnh có câu báo lỗi nằm ở link cột Liên quan.
