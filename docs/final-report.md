# Báo cáo tổng kết BK02

Số liệu lấy từ hai lượt chạy liên tiếp trên máy, sau khi tái cấu trúc repo. Truy vết từng TC: [traceability_matrix.md](traceability/_book-api/traceability_matrix.md).

## 1. Hai lượt chạy liên tiếp

| Lượt | Bắt đầu (+07) | Đạt | API · Web · E2E | Thời gian | Test chạy cùng lúc, tối đa | Riêng API | Lỗi dự kiến |
|---|---|---|---|---|---:|---:|---|
| 1 | 01-01-2027 01:13 | 158/158 | 82 · 75 · 1 | 1.5 phút | 5 | 3 | TC_080, TC_131 |
| 2 | 01-01-2027 01:14 | 158/158 | 82 · 75 · 1 | 1.5 phút | 5 | 3 | TC_080, TC_131 |

Không retry, không skip. "Lỗi dự kiến" là test đang fail đúng triệu chứng của bug đã ghi, assert giữ nguyên.

## 2. Đối chiếu yêu cầu

| Yêu cầu | Thực tế | Trạng thái |
|---|---|---|
| API ≥ 25 TC, ưu tiên High | 55 TC: 41 High, 6 Critical | Đạt |
| Web ≥ 15 TC | 49 TC: 37 High, 8 Critical | Đạt |
| Android ≥ 8 TC | 0 | **Chưa đạt**, đang tạm gác |
| E2E API + Web + Android | 1 kịch bản API → Web → API | **Chưa đủ**, thiếu Android |
| Test gắn TC ID gốc | 104 TC ID, đều có trong bộ TC (kiểm tự động khi nạp) | Đạt |
| ≥ 2 TC `@KnownBug` có link bug | 14 TC, gồm `BK_AUTH_TC_062` và `BK_AUTH_TC_075` | Đạt |
| PASS 2 lần liên tiếp, song song | Mục 1 | Đạt |
| API tối đa 3 luồng | Mục 1 | Đạt |
| GitHub Actions xanh trên `main`, tải được report | [Lượt 53015432574](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/runs/53015432574), artifact `reports` | Đạt |
| Không còn dữ liệu test | 0 người dùng, 0 sách mang `BK02_Nguyen01_`, `BK02_Nguyen02_` sau lượt 2 | Đạt |

## 3. TC `@KnownBug`

- **Còn lỗi:** `BK_AUTH_TC_080` ([bug](bugs/_book-api/auth/api/BUG_auth_1798740001_TC080.md)) và `BK_AUTH_TC_131` ([bug](bugs/_book-api/auth/web/BUG_auth_1798740002_TC131.md)).
- **Không còn tái hiện, test đạt thật:** `062`, `075` (F-19, [bug](bugs/_book-api/auth/api/BUG_auth_1798740003_TC062.md)), `090`, `098`, `099`, `102`, `103`, `104`, `154`, `176`, `183`, `190`. Xem [danh mục bug](bugs/_book-api/README.md).

## 4. TC có kỳ vọng khác TC gốc

20 TC được kiểm theo hành vi hiện hành, vì ứng dụng đã đổi sau khi bộ TC được viết. Các TC này **không** đạt theo kỳ vọng nguyên bản, và cần người phụ trách bộ TC xác nhận.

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

- Module BOOK và phần Android chưa tự động hoá.
- `BK_AUTH_TC_134` (tài khoản bị khoá) chưa làm: tài khoản khoá không đăng nhập được, mà chỉ chủ tài khoản mới xoá được, nên sẽ để lại rác trên demo.
- `BK_USER_TC_098` mới tự động hoá biến thể trùng email của người khác.
- Test Web thay các API thống kê ở Dashboard bằng dữ liệu rỗng để không làm quá tải demo. Số liệu trên Dashboard vì vậy không được kiểm.
- Server có lúc trả 400 hoặc 500 cho request hợp lệ khi quá tải, nên một lượt chạy vẫn có thể đỏ vì lý do này.
