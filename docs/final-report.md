# Báo cáo tổng kết BK02

Số liệu lấy từ hai lượt chạy liên tiếp trên máy, gồm cả Android trên emulator (`npm run test:all`). Truy vết từng TC: [traceability_matrix.md](traceability/_book-api/traceability_matrix.md).

## 1. Hai lượt chạy liên tiếp

| Lượt | Bắt đầu (+07) | Đạt | API · Web · E2E · Android | Thời gian | Test chạy cùng lúc, tối đa | Riêng API | Lỗi dự kiến |
|---|---|---|---|---|---:|---:|---|
| 1 | 01-01-2027 06:50 | 182/182 | 82 · 75 · 1 · 24 | 9.9 phút | 5 | 3 | TC_080, TC_131, TC_141 |
| 2 | 01-01-2027 07:00 | 182/182 | 82 · 75 · 1 · 24 | 10.6 phút | 5 | 3 | TC_080, TC_131, TC_141 |

Không retry, không skip. "Lỗi dự kiến" là test đang fail đúng triệu chứng của bug đã ghi, assert giữ nguyên.

## 2. Đối chiếu yêu cầu

| Yêu cầu | Thực tế | Trạng thái |
|---|---|---|
| API ≥ 25 TC, ưu tiên High | 55 TC: 41 High, 6 Critical | Đạt |
| Web ≥ 15 TC | 49 TC: 37 High, 8 Critical | Đạt |
| Android ≥ 8 TC | 17 TC: 16 High, 1 Critical | Đạt |
| E2E API + Web + Android | [cross-platform.android.spec.ts](../src/tests/e2e/user/cross-platform.android.spec.ts), thêm 1 kịch bản API → Web không cần thiết bị | Đạt |
| Test gắn TC ID gốc | 121 TC ID, đều có trong bộ TC (kiểm tự động khi nạp) | Đạt |
| ≥ 2 TC `@KnownBug` có link bug | 15 TC, gồm `BK_AUTH_TC_062`, `BK_AUTH_TC_075` | Đạt |
| PASS 2 lần liên tiếp, song song | Mục 1 | Đạt |
| API tối đa 3 luồng, Android 1 luồng cho 1 thiết bị | Mục 1 | Đạt |
| GitHub Actions xanh trên `main`, tải được report | Xem [tab Actions](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions); CI chạy API, Web, E2E không cần thiết bị | Đạt |
| Không còn dữ liệu test | 0 người dùng, 0 sách mang `BK02_Nguyen01_`, `BK02_Nguyen02_` sau lượt 2 | Đạt |

## 3. TC `@KnownBug`

- **Còn lỗi:** `BK_USER_TC_141` ([bug](bugs/_book-api/user/mobile/BUG_user_1798740004_TC141.md), Android), `BK_AUTH_TC_080` ([bug](bugs/_book-api/auth/api/BUG_auth_1798740001_TC080.md)) và `BK_AUTH_TC_131` ([bug](bugs/_book-api/auth/web/BUG_auth_1798740002_TC131.md)).
- **Không còn tái hiện, test đạt thật:** `062`, `075` (F-19, [bug](bugs/_book-api/auth/api/BUG_auth_1798740003_TC062.md)), `090`, `098`, `099`, `102`, `103`, `104`, `154`, `176`, `183`, `190`. Xem [danh mục bug](bugs/_book-api/README.md).

## 4. TC có kỳ vọng khác TC gốc

20 TC API và Web được kiểm theo hành vi hiện hành, vì ứng dụng đã đổi sau khi bộ TC được viết. Các TC này **không** đạt theo kỳ vọng nguyên bản, và cần người phụ trách bộ TC xác nhận.

| TC | Nền tảng | Kỳ vọng gốc | Kiểm hiện nay |
|---|---|---|---|
| `BK_AUTH_TC_073` | API | 400 `Invalid password.` | 401 `Invalid email or password.` |
| `BK_AUTH_TC_074` | API | 404 `User not found.` | 401 `Invalid email or password.` |
| `BK_AUTH_TC_081` | API | 400 `Invalid password.` hoặc 422 | 401 `Invalid email or password.` hoặc 422 |
| `BK_AUTH_TC_088` | API | 401, body `{}` | 401, body có `msg` |
| `BK_AUTH_TC_089` | API | 401, body `{}` | 401, body có `msg` |
| `BK_AUTH_TC_095` | API | 401 `Unauthorized` | 401, spec không cố định câu chữ của `msg` |
| `BK_AUTH_TC_097` | API | 401 `User no longer exists` | 401, spec không cố định câu chữ của `msg` |
| `BK_AUTH_TC_104` | API | 400 `Invalid password.` | 401 `Invalid email or password.` |
| `BK_AUTH_TC_114` | WEB | menu `Home` · `Profile` · `Settings` | có thêm `My orders` (chức năng đặt hàng) |
| `BK_AUTH_TC_122` | WEB | toast `Invalid password.` | toast `Invalid email or password.` |
| `BK_AUTH_TC_123` | WEB | toast `User not found.` | toast `Invalid email or password.` |
| `BK_AUTH_TC_139` | WEB | toast `Invalid password.` | toast `Invalid email or password.` |
| `BK_AUTH_TC_145` | WEB | Division `Cao Bằng` | `Tỉnh Cao Bằng` |
| `BK_AUTH_TC_148` | WEB | `Name is required.` khi chỉ có khoảng trắng | `Name must not be blank.` |
| `BK_AUTH_TC_178` | WEB | `Name is required.` khi chỉ có khoảng trắng | `Name must not be blank.` |
| `BK_AUTH_TC_182` | WEB | toast `Invalid data.` | toast `Old password is incorrect.` (400) |
| `BK_AUTH_TC_185` | WEB | toast `Invalid password.` | toast `Invalid email or password.` |
| `BK_AUTH_TC_188` | WEB | thông báo `Email already exists.` | dưới ô Email: `Email is already in use.` |
| `BK_USER_TC_076` | API | 200, B sửa được A | 403, chỉ chủ tài khoản được sửa |
| `BK_USER_TC_081` | API | 200, B xoá được A | 403, chỉ chủ tài khoản được xoá |

## 5. Giới hạn

- Module BOOK ngoài phạm vi. TC chọn và loại: [automation-case-selection.md](automation-case-selection.md).
- Android chỉ chạy trên một emulator (Android 14, 1080×2400) ở máy cá nhân, không chạy trên CI. Máy gập nắp thì lượt chạy hỏng.
- `BK_AUTH_TC_134`, `BK_USER_TC_155` (tài khoản bị khoá) chưa làm vì sẽ để lại tài khoản không xoá được trên demo.
- `BK_USER_TC_152`, `153` không tự động được: server nay chỉ cho tự sửa, tự xoá chính mình.
- `BK_USER_TC_141` mới kiểm phần Add user, chưa kiểm phần mở Update user sau đó.
- `BK_USER_TC_098` mới tự động hoá biến thể trùng email người khác.
- Test Web thay các API thống kê ở Dashboard bằng dữ liệu rỗng để không làm quá tải demo.
- Server có lúc trả 400 hoặc 500 khi quá tải, nên một lượt chạy vẫn có thể đỏ vì lý do này.
