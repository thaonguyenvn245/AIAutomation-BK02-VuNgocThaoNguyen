# Ma trận truy vết BK02: REQ → TC → script → kết quả

> Sinh bằng `npm run rtm` từ `reports/results.json`, không sửa tay. Lượt chạy: 01-01-2027, 2027-01-01T15:09:15.966Z, 184 test, 123 TC ID, 0 TC FAIL ngoài dự kiến.

- **✅ PASS**: Actual Result khớp Expected Result.
- **🐞 FAIL (Known Bug)**: fail đúng triệu chứng của bug đang Open, không sửa assert.
- **⚠️ FAIL (Expected Mismatch)**: app trả khác Expected của TC gốc, chờ xác nhận là TC cũ hay bug. Assert giữ đúng Expected gốc. Chi tiết: [báo cáo review](../../reviews/2027-01-01-review-testcases.md).

## 1. Độ phủ theo nền tảng (module AUTH và USER)

| Nền tảng | TC đã tự động | Critical | High |
|---|---:|---:|---:|
| API | 55/107 | 6/8 | 41/67 |
| Web | 49/135 | 8/13 | 37/61 |
| Android | 19/128 | 3/9 | 16/61 |

Android chạy trên emulator ở máy cá nhân, không chạy trên CI.

## 2. Chuỗi truy vết của TC đã tự động

| REQ ID | Yêu cầu | TC ID | Nền tảng | Priority | Script | Test Result | Bug |
|---|---|---|---|---|---|---|---|
| REQ-BK-AUTH-01 | Đăng ký thành công với tên + email + mật khẩu hợp lệ | [BK_AUTH_TC_059](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Critical | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-02 | Đăng ký không cần token | [BK_AUTH_TC_059](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Critical | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-10 | Đăng ký nhận đủ 3 content-type khai trong spec | [BK_AUTH_TC_060](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Medium | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-04 | Thiếu `name` bị từ chối | [BK_AUTH_TC_061](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-05 | Thiếu `email` bị từ chối với lỗi thiếu field | [BK_AUTH_TC_062](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | [F-19 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-06 | Thiếu `password` bị từ chối | [BK_AUTH_TC_063](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-07 | `email` sai định dạng bị từ chối | [BK_AUTH_TC_064](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS (6 biến thể) | — |
| REQ-BK-AUTH-08 | Không đăng ký trùng email | [BK_AUTH_TC_065](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-09 | Kiểm trùng email không phân biệt hoa thường | [BK_AUTH_TC_066](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-01 | Đăng ký thành công với tên + email + mật khẩu hợp lệ | [BK_AUTH_TC_067](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-35 | Thông tin người dùng hiện tại không lộ khoá ngoài danh sách | [BK_AUTH_TC_067](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-01 | Đăng ký thành công với tên + email + mật khẩu hợp lệ | [BK_AUTH_TC_068](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS (4 biến thể) | — |
| REQ-BK-AUTH-36 | Thông tin trả về khớp dữ liệu đã đăng ký | [BK_AUTH_TC_068](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [register.spec.ts](../../../src/tests/api/auth/register.spec.ts) | ✅ PASS (4 biến thể) | — |
| REQ-BK-AUTH-11 | Đăng nhập thành công | [BK_AUTH_TC_069](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Critical | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-23 | Đăng nhập nhận đủ 3 content-type khai trong spec | [BK_AUTH_TC_070](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Medium | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-13 | Access token từ đăng nhập dùng được cho endpoint cần xác thực | [BK_AUTH_TC_071](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-14 | Email đăng nhập không phân biệt hoa thường | [BK_AUTH_TC_072](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Medium | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-15 | Sai mật khẩu bị từ chối | [BK_AUTH_TC_073](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) (3 biến thể) | — |
| REQ-BK-AUTH-16 | Email chưa đăng ký bị từ chối | [BK_AUTH_TC_074](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-17 | Thiếu `email` bị từ chối với lỗi thiếu field | [BK_AUTH_TC_075](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | [F-19 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-18 | Thiếu `password` bị từ chối | [BK_AUTH_TC_076](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-19 | `email` sai định dạng bị từ chối | [BK_AUTH_TC_077](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS (4 biến thể) | — |
| REQ-BK-AUTH-20 | Cookie `refetchToken` được set với đủ cờ bảo mật | [BK_AUTH_TC_078](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-21 | Cookie `accessToken` mang cùng giá trị với `accessToken` trong body | [BK_AUTH_TC_079](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Medium | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-22 | Cookie `accessToken` có cờ `HttpOnly` · `Secure` · `SameSite` | [BK_AUTH_TC_080](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | 🐞 FAIL (Known Bug) | [F-03 (Open)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-15 | Sai mật khẩu bị từ chối | [BK_AUTH_TC_081](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) (4 biến thể) | — |
| REQ-BK-AUTH-24 | Làm mới token thành công bằng cookie `refetchToken` | [BK_AUTH_TC_082](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | Critical | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-25 | Access token mới từ làm mới token dùng được | [BK_AUTH_TC_083](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-27 | Thiếu cookie `refetchToken` bị từ chối | [BK_AUTH_TC_084](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-28 | Cookie `refetchToken` không hợp lệ bị từ chối | [BK_AUTH_TC_085](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-29 | Đăng xuất thành công | [BK_AUTH_TC_086](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | Critical | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-32 | Đăng xuất yêu cầu trình duyệt xoá cookie `refetchToken` | [BK_AUTH_TC_087](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | Medium | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-30 | Đăng xuất không có token bị từ chối | [BK_AUTH_TC_088](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-31 | Đăng xuất với token không hợp lệ bị từ chối | [BK_AUTH_TC_089](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-33 | Sau đăng xuất, `refetchToken` của phiên không còn làm mới được token | [BK_AUTH_TC_090](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | [F-17 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-34 | Lấy thông tin người dùng hiện tại | [BK_AUTH_TC_091](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | Critical | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-35 | Thông tin người dùng hiện tại không lộ khoá ngoài danh sách | [BK_AUTH_TC_092](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-36 | Thông tin trả về khớp dữ liệu đã đăng ký | [BK_AUTH_TC_093](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-37 | Lấy thông tin khi không có token bị từ chối | [BK_AUTH_TC_094](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-38 | Lấy thông tin với token không hợp lệ bị từ chối | [BK_AUTH_TC_095](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-39 | Endpoint cần xác thực chỉ nhận token qua header `Authorization` | [BK_AUTH_TC_096](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-40 | Token của tài khoản đã bị xoá không còn dùng được | [BK_AUTH_TC_097](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-41 | Cập nhật tên hiển thị qua hồ sơ | [BK_AUTH_TC_098](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS | [F-16 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-42 | Thông tin người dùng phản ánh tên đã cập nhật | [BK_AUTH_TC_099](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS | [F-16 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-43 | Cập nhật hồ sơ khi không có token bị từ chối | [BK_AUTH_TC_100](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-44 | Cập nhật hồ sơ với `email` sai định dạng bị từ chối | [BK_AUTH_TC_101](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | Medium | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-45 | Đổi mật khẩu qua hồ sơ | [BK_AUTH_TC_102](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS | [F-16 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-46 | Đăng nhập được bằng mật khẩu mới sau khi đổi | [BK_AUTH_TC_103](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS | [F-16 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-47 | Mật khẩu cũ bị từ chối sau khi đổi | [BK_AUTH_TC_104](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ⚠️ FAIL (Expected Mismatch) | [F-16 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-48 | Body lỗi kiểm tra dữ liệu có hình dạng `msg` + `fields` | [BK_AUTH_TC_105](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | Medium | [profile.spec.ts](../../../src/tests/api/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-03 | Tài khoản vừa đăng ký đăng nhập được | [BK_AUTH_TC_106](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | Critical | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-12 | Đăng nhập không cần token | [BK_AUTH_TC_107](../../testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | API | High | [login.spec.ts](../../../src/tests/api/auth/login.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-26 | Làm mới token không cần header `Authorization` | [BK_AUTH_TC_108](../../testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | API | High | [session.spec.ts](../../../src/tests/api/auth/session.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-49 | Màn hình Sign in có đủ ô nhập và nút | [BK_AUTH_TC_109](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-50 | Chưa đăng nhập, nút avatar mở Sign in | [BK_AUTH_TC_110](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-11 | Đăng nhập thành công | [BK_AUTH_TC_112](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | Critical | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-59 | Sau đăng nhập, Dashboard chào đúng tên | [BK_AUTH_TC_113](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-92 | Menu tài khoản trên web | [BK_AUTH_TC_114](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-94 | Đăng xuất đưa về Sign in kèm thông báo | [BK_AUTH_TC_115](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | Critical | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-52 | Sign in: bỏ trống Email bị chặn | [BK_AUTH_TC_116](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-53 | Sign in: bỏ trống Password bị chặn | [BK_AUTH_TC_117](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-54 | Sign in: Email sai định dạng bị chặn ngay phía client | [BK_AUTH_TC_119](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS (5 biến thể) | — |
| REQ-BK-AUTH-15 | Sai mật khẩu bị từ chối | [BK_AUTH_TC_122](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) (3 biến thể) | — |
| REQ-BK-AUTH-16 | Email chưa đăng ký bị từ chối | [BK_AUTH_TC_123](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-14 | Email đăng nhập không phân biệt hoa thường | [BK_AUTH_TC_126](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-93 | Phiên đăng nhập được giữ khi tải lại trang | [BK_AUTH_TC_129](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-96 | Khách mở URL cần đăng nhập bị chuyển sang Sign in | [BK_AUTH_TC_130](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | Critical | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-97 | Đăng nhập từ trang có `redirect` quay về đúng URL gốc, giữ cả query | [BK_AUTH_TC_131](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | Medium | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | 🐞 FAIL (Known Bug) | [AMB-BK-AUTH-25 (Open)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-95 | Đăng xuất xoá token lưu trên trình duyệt | [BK_AUTH_TC_137](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | Critical | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-15 | Sai mật khẩu bị từ chối | [BK_AUTH_TC_139](../../testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ⚠️ FAIL (Expected Mismatch) (2 biến thể) | — |
| REQ-BK-AUTH-65 | Màn hình Sign up có đủ các ô | [BK_AUTH_TC_141](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-01 | Đăng ký thành công với tên + email + mật khẩu hợp lệ | [BK_AUTH_TC_144](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | Critical | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-89 | Địa chỉ gửi lên server là chuỗi ghép 3 ô | [BK_AUTH_TC_145](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-03 | Tài khoản vừa đăng ký đăng nhập được | [BK_AUTH_TC_146](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | Critical | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-68 | Sign up: bỏ trống Name bị chặn | [BK_AUTH_TC_148](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ⚠️ FAIL (Expected Mismatch) (2 biến thể) | — |
| REQ-BK-AUTH-69 | Sign up: bỏ trống Email bị chặn | [BK_AUTH_TC_149](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-70 | Sign up: bỏ trống Password bị chặn | [BK_AUTH_TC_150](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-71 | Sign up: bỏ trống Password Confirmation bị chặn | [BK_AUTH_TC_151](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-73 | Name tối đa 191 ký tự | [BK_AUTH_TC_153](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-73 | Name tối đa 191 ký tự | [BK_AUTH_TC_154](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS (4 biến thể) | [AMB-BK-AUTH-33 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-74 | Sign up: Email sai định dạng bị chặn | [BK_AUTH_TC_155](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS (5 biến thể) | — |
| REQ-BK-AUTH-75 | Mật khẩu xác nhận phải khớp | [BK_AUTH_TC_156](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-08 | Không đăng ký trùng email | [BK_AUTH_TC_157](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-81 | Lỗi email trùng hiện ngay dưới ô Email | [BK_AUTH_TC_157](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-09 | Kiểm trùng email không phân biệt hoa thường | [BK_AUTH_TC_158](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-81 | Lỗi email trùng hiện ngay dưới ô Email | [BK_AUTH_TC_158](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-01 | Đăng ký thành công với tên + email + mật khẩu hợp lệ | [BK_AUTH_TC_171](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-03 | Tài khoản vừa đăng ký đăng nhập được | [BK_AUTH_TC_171](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-94 | Đăng xuất đưa về Sign in kèm thông báo | [BK_AUTH_TC_171](../../testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | Web | High | [register.spec.ts](../../../src/tests/web/auth/register.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-101 | My Profile hiển thị dữ liệu hiện tại của tài khoản | [BK_AUTH_TC_172](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-103 | Cập nhật hồ sơ thành công | [BK_AUTH_TC_174](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | Critical | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-AUTH-104 | Tên mới hiển thị ở Dashboard | [BK_AUTH_TC_175](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-115 | Mở thẳng URL My Profile khi đã đăng nhập hiển thị My Profile | [BK_AUTH_TC_176](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | Medium | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS (2 biến thể) | [AMB-BK-AUTH-29 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-105 | My Profile: bỏ trống Name bị chặn | [BK_AUTH_TC_178](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ⚠️ FAIL (Expected Mismatch) (2 biến thể) | — |
| REQ-BK-AUTH-106 | My Profile: Email sai định dạng bị chặn | [BK_AUTH_TC_179](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-AUTH-107 | Đổi mật khẩu bắt buộc nhập Old Password | [BK_AUTH_TC_180](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-108 | My Profile: mật khẩu xác nhận phải khớp | [BK_AUTH_TC_181](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-109 | Old Password sai thì không đổi được mật khẩu | [BK_AUTH_TC_182](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-114 | Save Profile vẫn gửi được sau một lần bị server từ chối | [BK_AUTH_TC_183](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | Medium | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | [AMB-BK-AUTH-28 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-110 | Đổi mật khẩu thành công thì tự đăng xuất | [BK_AUTH_TC_184](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | Critical | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-111 | Sau khi đổi, mật khẩu cũ bị từ chối | [BK_AUTH_TC_185](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-112 | Sau khi đổi, mật khẩu mới đăng nhập được | [BK_AUTH_TC_186](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-120 | My Profile: đổi Email sang email đã có bị từ chối | [BK_AUTH_TC_188](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-AUTH-118 | Save lưu cấu hình giao diện lên tài khoản | [BK_AUTH_TC_190](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | Medium | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | [AMB-BK-AUTH-30 (Verified)](../../bugs/_book-api/README.md) |
| REQ-BK-AUTH-101 | My Profile hiển thị dữ liệu hiện tại của tài khoản | [BK_AUTH_TC_192](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [profile.spec.ts](../../../src/tests/web/auth/profile.spec.ts) | ✅ PASS | — |
| REQ-BK-AUTH-96 | Khách mở URL cần đăng nhập bị chuyển sang Sign in | [BK_AUTH_TC_193](../../testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | Web | High | [login.spec.ts](../../../src/tests/web/auth/login.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-USER-104 | Người dùng đã đăng nhập sửa được người dùng khác | [BK_USER_TC_076](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | High | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-USER-114 | Người dùng đã đăng nhập xoá được người dùng khác | [BK_USER_TC_081](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | High | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-USER-93 | Đổi email sang email mới | [BK_USER_TC_098](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | High | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-94 | Đổi sang email của người dùng khác bị từ chối | [BK_USER_TC_098](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | High | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-95 | Gửi lại email của chính mình khác hoa/thường được chấp nhận | [BK_USER_TC_098](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | High | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-105 | Người dùng sửa được chính mình qua API | [BK_USER_TC_101](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | Medium | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-106 | Trường ngoài schema bị bỏ qua khi sửa | [BK_USER_TC_102](../../testcases/_book-api/user/api/parts/part_03_api_sua_xoa.md) | API | High | [ownership.spec.ts](../../../src/tests/api/user/ownership.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-20 | Đã đăng nhập có nút New user và nút ⋮ mỗi dòng | [BK_USER_TC_108](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-36 | Hộp thoại Update user điền sẵn dữ liệu | [BK_USER_TC_116](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-USER-08 | Tìm kiếm theo từ khoá | [BK_USER_TC_121](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-USER-15 | Điều kiện lọc tự áp dụng khi nhập Value | [BK_USER_TC_130](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS (3 biến thể) | — |
| REQ-BK-USER-26 | Add user: bỏ trống Name bị chặn | [BK_USER_TC_134](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-27 | Add user: bỏ trống Email bị chặn | [BK_USER_TC_135](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-28 | Add user: Password bắt buộc | [BK_USER_TC_136](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-31 | Add user: Email sai định dạng bị chặn | [BK_USER_TC_140](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS (4 biến thể) | — |
| REQ-BK-USER-124 | Mở lại Add user hoặc Update user không mang lỗi cũ | [BK_USER_TC_141](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | 🐞 FAIL (Known Bug) | [REQ-BK-USER-124 (Open)](../../bugs/_book-api/README.md) |
| REQ-BK-USER-22 | Không sửa/xoá chính mình từ danh sách | [BK_USER_TC_144](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-23 | Menu của dòng người khác cho Edit và Delete | [BK_USER_TC_145](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-01 | Không cần đăng nhập vẫn xem được danh sách người dùng | [BK_USER_TC_150](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-19 | Khách không có nút tạo và nút thao tác dòng | [BK_USER_TC_151](../../testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | Android | High | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-129 | Update user trên Android lưu thành công | [BK_USER_TC_152](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | Critical | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | 🐞 FAIL (Known Bug) | [REQ-BK-USER-129 (Open)](../../bugs/_book-api/README.md) |
| REQ-BK-USER-42 | Xác nhận xoá gỡ người dùng khỏi danh sách | [BK_USER_TC_153](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | Critical | [user-list.spec.ts](../../../src/tests/mobile/user/user-list.spec.ts) | ⚠️ FAIL (Expected Mismatch) | — |
| REQ-BK-USER-32 | Add user: mật khẩu xác nhận phải khớp | [BK_USER_TC_157](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-33 | Email đã tồn tại bị từ chối khi tạo người dùng | [BK_USER_TC_158](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS (2 biến thể) | — |
| REQ-BK-USER-34 | Tạo người dùng thành công | [BK_USER_TC_159](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | Critical | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS | — |
| REQ-BK-USER-35 | Tài khoản vừa tạo đăng nhập được bằng mật khẩu đã đặt | [BK_USER_TC_160](../../testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | Android | High | [user-dialog.spec.ts](../../../src/tests/mobile/user/user-dialog.spec.ts) | ✅ PASS | — |

## 3. Độ phủ theo REQ của module AUTH

| REQ ID | Yêu cầu | TC (`BK_AUTH_…`) | Đã tự động | Trạng thái |
|---|---|---|---:|---|
| REQ-BK-AUTH-01 | Đăng ký thành công với tên + email + mật khẩu hợp lệ | TC_029, TC_030, TC_039, TC_053, TC_054, TC_055, TC_059, TC_067, TC_068, TC_144, TC_168, TC_169, TC_170, TC_171 | 5/14 | 🟨 Một phần |
| REQ-BK-AUTH-02 | Đăng ký không cần token | TC_059 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-03 | Tài khoản vừa đăng ký đăng nhập được | TC_004, TC_031, TC_054, TC_106, TC_146, TC_171 | 3/6 | 🟨 Một phần |
| REQ-BK-AUTH-04 | Thiếu `name` bị từ chối | TC_061 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-05 | Thiếu `email` bị từ chối với lỗi thiếu field | TC_062 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-06 | Thiếu `password` bị từ chối | TC_063 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-07 | `email` sai định dạng bị từ chối | TC_064 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-08 | Không đăng ký trùng email | TC_041, TC_065, TC_157 | 2/3 | 🟨 Một phần |
| REQ-BK-AUTH-09 | Kiểm trùng email không phân biệt hoa thường | TC_042, TC_066, TC_158 | 2/3 | 🟨 Một phần |
| REQ-BK-AUTH-10 | Đăng ký nhận đủ 3 content-type khai trong spec | TC_060 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-11 | Đăng nhập thành công | TC_004, TC_019, TC_054, TC_069, TC_112, TC_136 | 2/6 | 🟨 Một phần |
| REQ-BK-AUTH-12 | Đăng nhập không cần token | TC_107 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-13 | Access token từ đăng nhập dùng được cho endpoint cần xác thực | TC_071 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-14 | Email đăng nhập không phân biệt hoa thường | TC_017, TC_072, TC_126 | 2/3 | 🟨 Một phần |
| REQ-BK-AUTH-15 | Sai mật khẩu bị từ chối | TC_013, TC_023, TC_073, TC_081, TC_122, TC_139 | 4/6 | 🟨 Một phần |
| REQ-BK-AUTH-16 | Email chưa đăng ký bị từ chối | TC_014, TC_074, TC_123 | 2/3 | 🟨 Một phần |
| REQ-BK-AUTH-17 | Thiếu `email` bị từ chối với lỗi thiếu field | TC_075 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-18 | Thiếu `password` bị từ chối | TC_076 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-19 | `email` sai định dạng bị từ chối | TC_077 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-20 | Cookie `refetchToken` được set với đủ cờ bảo mật | TC_078 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-21 | Cookie `accessToken` mang cùng giá trị với `accessToken` trong body | TC_079 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-22 | Cookie `accessToken` có cờ `HttpOnly` · `Secure` · `SameSite` | TC_080 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-23 | Đăng nhập nhận đủ 3 content-type khai trong spec | TC_070 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-24 | Làm mới token thành công bằng cookie `refetchToken` | TC_082 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-25 | Access token mới từ làm mới token dùng được | TC_083 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-26 | Làm mới token không cần header `Authorization` | TC_108 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-27 | Thiếu cookie `refetchToken` bị từ chối | TC_084 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-28 | Cookie `refetchToken` không hợp lệ bị từ chối | TC_085 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-29 | Đăng xuất thành công | TC_086 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-30 | Đăng xuất không có token bị từ chối | TC_088 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-31 | Đăng xuất với token không hợp lệ bị từ chối | TC_089 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-32 | Đăng xuất yêu cầu trình duyệt xoá cookie `refetchToken` | TC_087 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-33 | Sau đăng xuất, `refetchToken` của phiên không còn làm mới được token | TC_090 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-34 | Lấy thông tin người dùng hiện tại | TC_091 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-35 | Thông tin người dùng hiện tại không lộ khoá ngoài danh sách | TC_067, TC_092 | 2/2 | ✅ Đủ |
| REQ-BK-AUTH-36 | Thông tin trả về khớp dữ liệu đã đăng ký | TC_068, TC_093 | 2/2 | ✅ Đủ |
| REQ-BK-AUTH-37 | Lấy thông tin khi không có token bị từ chối | TC_094 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-38 | Lấy thông tin với token không hợp lệ bị từ chối | TC_095 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-39 | Endpoint cần xác thực chỉ nhận token qua header `Authorization` | TC_096 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-40 | Token của tài khoản đã bị xoá không còn dùng được | TC_097 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-41 | Cập nhật tên hiển thị qua hồ sơ | TC_098 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-42 | Thông tin người dùng phản ánh tên đã cập nhật | TC_099 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-43 | Cập nhật hồ sơ khi không có token bị từ chối | TC_100 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-44 | Cập nhật hồ sơ với `email` sai định dạng bị từ chối | TC_101 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-45 | Đổi mật khẩu qua hồ sơ | TC_102 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-46 | Đăng nhập được bằng mật khẩu mới sau khi đổi | TC_103 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-47 | Mật khẩu cũ bị từ chối sau khi đổi | TC_104 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-48 | Body lỗi kiểm tra dữ liệu có hình dạng `msg` + `fields` | TC_105 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-49 | Màn hình Sign in có đủ ô nhập và nút | TC_001, TC_109, TC_140 | 1/3 | 🟨 Một phần |
| REQ-BK-AUTH-50 | Chưa đăng nhập, nút avatar mở Sign in | TC_002, TC_110 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-51 | Thẻ "Book management sign in" trên Dashboard mở Sign in | TC_003, TC_111 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-52 | Sign in: bỏ trống Email bị chặn | TC_007, TC_009, TC_116, TC_118 | 1/4 | 🟨 Một phần |
| REQ-BK-AUTH-53 | Sign in: bỏ trống Password bị chặn | TC_008, TC_009, TC_117, TC_118 | 1/4 | 🟨 Một phần |
| REQ-BK-AUTH-54 | Sign in: Email sai định dạng bị chặn ngay phía client | TC_010, TC_022, TC_119, TC_138 | 1/4 | 🟨 Một phần |
| REQ-BK-AUTH-55 | Sau lần gửi đầu, lỗi ô nhập cập nhật ngay khi sửa | TC_011, TC_120 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-56 | Nút con mắt hiện mật khẩu dạng chữ | TC_012, TC_121 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-57 | Đăng nhập thất bại giữ nguyên dữ liệu đã nhập | TC_015, TC_124 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-58 | Thông báo kết quả tự đóng | TC_016, TC_125 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-59 | Sau đăng nhập, Dashboard chào đúng tên | TC_004, TC_020, TC_031, TC_113 | 1/4 | 🟨 Một phần |
| REQ-BK-AUTH-60 | Menu avatar khi đã đăng nhập | TC_005, TC_020, TC_031 | 0/3 | ⬜ Chưa tự động |
| REQ-BK-AUTH-61 | Phiên đăng nhập được giữ sau khi tắt hẳn app | TC_024 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-62 | Đăng xuất từ menu avatar đưa về Sign in | TC_006, TC_021, TC_054 | 0/3 | ⬜ Chưa tự động |
| REQ-BK-AUTH-63 | Mất mạng khi đăng nhập: không vào hệ thống, giữ dữ liệu | TC_025 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-64 | Back hệ thống ở Sign in quay về màn hình trước | TC_018 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-65 | Màn hình Sign up có đủ các ô | TC_026, TC_044, TC_045, TC_141, TC_165 | 1/5 | 🟨 Một phần |
| REQ-BK-AUTH-66 | Link "Get started" mở Sign up | TC_027, TC_142 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-67 | Link "Sign in" trên Sign up về Sign in | TC_028, TC_143 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-68 | Sign up: bỏ trống Name bị chặn | TC_032, TC_036, TC_148 | 1/3 | 🟨 Một phần |
| REQ-BK-AUTH-69 | Sign up: bỏ trống Email bị chặn | TC_033, TC_036, TC_149 | 1/3 | 🟨 Một phần |
| REQ-BK-AUTH-70 | Sign up: bỏ trống Password bị chặn | TC_034, TC_036, TC_150 | 1/3 | 🟨 Một phần |
| REQ-BK-AUTH-71 | Sign up: bỏ trống Password Confirmation bị chặn | TC_035, TC_036, TC_151 | 1/3 | 🟨 Một phần |
| REQ-BK-AUTH-72 | Phone không bắt buộc | TC_029, TC_036, TC_046, TC_152, TC_159 | 0/5 | ⬜ Chưa tự động |
| REQ-BK-AUTH-73 | Name tối đa 191 ký tự | TC_037, TC_038, TC_153, TC_154 | 2/4 | 🟨 Một phần |
| REQ-BK-AUTH-74 | Sign up: Email sai định dạng bị chặn | TC_040, TC_155 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-75 | Mật khẩu xác nhận phải khớp | TC_043, TC_156 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-76 | Division liệt kê đơn vị hành chính cấp tỉnh | TC_030, TC_047, TC_160 | 0/3 | ⬜ Chưa tự động |
| REQ-BK-AUTH-77 | Ward bị khoá khi chưa chọn Division | TC_026, TC_048, TC_161 | 0/3 | ⬜ Chưa tự động |
| REQ-BK-AUTH-78 | Ward liệt kê phường theo Division đã chọn | TC_030, TC_049, TC_162 | 0/3 | ⬜ Chưa tự động |
| REQ-BK-AUTH-79 | Address bị khoá cho tới khi chọn Ward | TC_026, TC_030, TC_048, TC_163 | 0/4 | ⬜ Chưa tự động |
| REQ-BK-AUTH-80 | Đổi Division xoá Ward đã chọn | TC_050, TC_164 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-81 | Lỗi email trùng hiện ngay dưới ô Email | TC_041, TC_042, TC_157, TC_158 | 2/4 | 🟨 Một phần |
| REQ-BK-AUTH-82 | Back hệ thống ở Sign up về Sign in, không hỏi xác nhận | TC_051 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-83 | Dữ liệu Sign up được giữ khi rời màn hình rồi quay lại | TC_052, TC_166 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-84 | Dữ liệu form giữ nguyên khi app xuống nền | TC_056 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-85 | Xoay ngang được, dữ liệu form giữ nguyên | TC_057 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-86 | Bàn phím không che ô đang nhập | TC_058 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-87 | Nhấn Enter trong form Sign in gửi đăng nhập | TC_127, TC_140 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-88 | Nhấn Enter trong Sign up **không** gửi form | TC_167 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-89 | Địa chỉ gửi lên server là chuỗi ghép 3 ô | TC_145 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-90 | Đăng ký thành công thì form Sign up được làm trống | TC_147 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-91 | Sign in giữ dữ liệu đã nhập khi rời trang trong ứng dụng rồi quay lại | TC_128 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-92 | Menu tài khoản trên web | TC_114 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-93 | Phiên đăng nhập được giữ khi tải lại trang | TC_129 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-94 | Đăng xuất đưa về Sign in kèm thông báo | TC_115, TC_171 | 2/2 | ✅ Đủ |
| REQ-BK-AUTH-95 | Đăng xuất xoá token lưu trên trình duyệt | TC_137 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-96 | Khách mở URL cần đăng nhập bị chuyển sang Sign in | TC_130, TC_193 | 2/2 | ✅ Đủ |
| REQ-BK-AUTH-97 | Đăng nhập từ trang có `redirect` quay về đúng URL gốc, giữ cả query | TC_131 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-98 | Đăng nhập không có `redirect` về Dashboard | TC_132 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-99 | Đã đăng nhập vẫn mở được trang Sign in | TC_133 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-100 | Tài khoản bị khoá không đăng nhập được | TC_134 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-101 | My Profile hiển thị dữ liệu hiện tại của tài khoản | TC_172, TC_192, TC_194, TC_209 | 2/4 | 🟨 Một phần |
| REQ-BK-AUTH-102 | Nút Save Profile và Reset mờ khi chưa sửa gì | TC_173, TC_195 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-103 | Cập nhật hồ sơ thành công | TC_174 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-104 | Tên mới hiển thị ở Dashboard | TC_175 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-105 | My Profile: bỏ trống Name bị chặn | TC_178, TC_198 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-106 | My Profile: Email sai định dạng bị chặn | TC_179, TC_199 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-107 | Đổi mật khẩu bắt buộc nhập Old Password | TC_180, TC_200 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-108 | My Profile: mật khẩu xác nhận phải khớp | TC_181, TC_201 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-109 | Old Password sai thì không đổi được mật khẩu | TC_182 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-110 | Đổi mật khẩu thành công thì tự đăng xuất | TC_184 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-111 | Sau khi đổi, mật khẩu cũ bị từ chối | TC_185 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-112 | Sau khi đổi, mật khẩu mới đăng nhập được | TC_186 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-113 | Reset khôi phục giá trị đã lưu | TC_187, TC_202 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-114 | Save Profile vẫn gửi được sau một lần bị server từ chối | TC_183 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-115 | Mở thẳng URL My Profile khi đã đăng nhập hiển thị My Profile | TC_176 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-116 | Màn hình Setting account có đủ thành phần | TC_177, TC_197 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-117 | Chọn theme áp dụng ngay, chưa cần Save | TC_189, TC_204 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-118 | Save lưu cấu hình giao diện lên tài khoản | TC_190, TC_205 | 1/2 | 🟨 Một phần |
| REQ-BK-AUTH-119 | Reset đưa theme về System | TC_191, TC_206 | 0/2 | ⬜ Chưa tự động |
| REQ-BK-AUTH-120 | My Profile: đổi Email sang email đã có bị từ chối | TC_188 | 1/1 | ✅ Đủ |
| REQ-BK-AUTH-121 | Tài khoản bị khoá được báo khoá trước khi kiểm mật khẩu | TC_135 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-122 | Save Profile trên Android cập nhật hồ sơ thành công | TC_196 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-123 | Back hệ thống ở My Profile quay về màn hình trước | TC_203 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-124 | Reset ở Setting account trả về theme đang áp dụng lúc mở màn hình | TC_207 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-125 | Theme và màu vừa chọn áp dụng toàn app, giữ khi rời màn hình | TC_208 | 0/1 | ⬜ Chưa tự động |
| REQ-BK-AUTH-126 | Exit app đưa về màn hình chính của máy, mở lại vẫn đăng nhập | TC_210 | 0/1 | ⬜ Chưa tự động |
