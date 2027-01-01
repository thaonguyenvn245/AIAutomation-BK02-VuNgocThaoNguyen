# Báo cáo tổng kết BK02

Số liệu lấy từ các lượt chạy thật trên máy ngày 01-01-2027, Android chạy trên emulator. Truy vết từng TC: [traceability_matrix.md](traceability/_book-api/traceability_matrix.md).

## 1. Hai lượt chạy liên tiếp

Cả bộ (`npm run test:all`: API, Web, E2E, Android) chạy 2 lượt liên tiếp. RTM và report Allure lấy từ lượt 2.

| Lượt | Bắt đầu (+07) | Nhóm | Test | Đạt | Lệch TC gốc | Lỗi đã biết | Đỏ ngoài dự kiến | Thời gian cả lượt |
|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | 21:58 | API · Web · E2E | 158 | 129 | 27 | 2 | 0 | 11,0 phút |
| 1 | 21:58 | Android | 26 | 23 | 1 | 2 | 0 | |
| 2 | 22:09 | API · Web · E2E | 158 | 129 | 27 | 2 | 0 | 11,4 phút |
| 2 | 22:09 | Android | 26 | 23 | 1 | 2 | 0 | |

Chạy cùng lúc tối đa 5 luồng, riêng API 3, Android 1.

- **Học viên chạy lại** `npm test` lúc 09:32 (không gồm Android): 158 test trong 1,5 phút, số đạt, lệch và lỗi đã biết giống phần API, Web, E2E ở trên.
- **Pass rate:** 152/152 test, không tính lỗi dự kiến. Trên toàn bộ: 152/184 test, 98/123 TC đạt đúng Expected gốc.
- **Lỗi dự kiến:** test đang fail đúng triệu chứng đã ghi, assert giữ nguyên. Gồm lỗi đã biết (TC_080, TC_131, TC_141, TC_152) và 21 TC lệch ở mục 4.
- Không retry, không skip.

**Lượt Android đỏ trước đó:** lúc 08:01 và 08:13, hai lượt có test đỏ hoặc treo ở bước mở app (`BK_USER_TC_130`, `134`, `140`, `159`). Nguyên nhân là framework xoá dữ liệu khi app chưa đóng hẳn, Android giết nhầm tiến trình vừa mở. Đã sửa ở `resetApp()` trong [mobile.fixture.ts](../src/fixtures/mobile.fixture.ts), không đổi assert. Các lượt trong bảng chạy sau khi sửa. Chi tiết: [lỗi đã gặp](../memories/framework/loi-da-gap-va-cach-sua.md).

## 2. Đối chiếu yêu cầu

| Yêu cầu | Thực tế | Trạng thái |
|---|---|---|
| API ≥ 25 TC, ưu tiên High | 55 TC: 41 High, 6 Critical | Đạt |
| Web ≥ 15 TC | 49 TC: 37 High, 8 Critical | Đạt |
| Android ≥ 8 TC | 19 TC: 16 High, 3 Critical | Đạt |
| E2E API + Web + Android | [cross-platform.android.spec.ts](../src/tests/e2e/user/cross-platform.android.spec.ts), thêm 1 kịch bản API → Web không cần thiết bị | Đạt |
| Test gắn TC ID gốc | 123 TC ID, đều có trong bộ TC (kiểm tự động khi nạp) | Đạt |
| ≥ 2 TC `@KnownBug` có link bug | 16 TC, gồm `BK_AUTH_TC_062`, `BK_AUTH_TC_075` | Đạt |
| PASS 2 lần liên tiếp, song song | Mục 1 | Đạt |
| API tối đa 3 luồng, Android 1 luồng cho 1 thiết bị | Mục 1 | Đạt |
| GitHub Actions xanh trên `main`, tải được report | Xem [tab Actions](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions); CI chạy API, Web, E2E không cần thiết bị | Đạt |
| Không còn dữ liệu test | 0 người dùng, 0 sách mang `Nguyen01_`, `Nguyen02_` sau lượt 2 | Đạt |

## 3. TC `@KnownBug`

- **Còn lỗi:** `BK_USER_TC_152` ([bug](bugs/_book-api/user/mobile/BUG_user_1798740005_TC152.md), Android), `BK_USER_TC_141` ([bug](bugs/_book-api/user/mobile/BUG_user_1798740004_TC141.md), Android), `BK_AUTH_TC_080` ([bug](bugs/_book-api/auth/api/BUG_auth_1798740001_TC080.md)) và `BK_AUTH_TC_131` ([bug](bugs/_book-api/auth/web/BUG_auth_1798740002_TC131.md)).
- **Không còn tái hiện, test đạt thật:** `062`, `075` (F-19, [bug](bugs/_book-api/auth/api/BUG_auth_1798740003_TC062.md)), `090`, `098`, `099`, `102`, `103`, `104`, `154`, `176`, `183`, `190`. Xem [danh mục bug](bugs/_book-api/README.md).

## 4. TC lệch bản gốc

21 TC giữ đúng Expected gốc nhưng app trả khác, vì ứng dụng đã đổi sau khi bộ TC được viết. Các TC này **không đạt**: test được đánh dấu lỗi dự kiến và không tính vào pass rate. Từng TC, Expected gốc và hành vi hiện nay: [báo cáo review](reviews/2027-01-01-review-testcases.md). Cần người phụ trách bộ TC xác nhận.

Ở những TC này, phần sau assertion bị lệch không được kiểm. Rõ nhất là `BK_AUTH_TC_145`.

## 5. Giới hạn

- Module BOOK ngoài phạm vi. TC chọn và loại: [automation-case-selection.md](automation-case-selection.md).
- Android chỉ chạy trên một emulator (Android 14, 1080×2400) ở máy cá nhân, không chạy trên CI. Máy gập nắp thì lượt chạy hỏng.
- `BK_AUTH_TC_134`, `BK_USER_TC_155` (tài khoản bị khoá) chưa làm vì sẽ để lại tài khoản không xoá được trên demo.
- `BK_USER_TC_141` mới kiểm phần Add user, chưa kiểm phần mở Update user sau đó.
- `BK_USER_TC_098` mới tự động hoá biến thể trùng email người khác.
- Test Web thay các API thống kê ở Dashboard bằng dữ liệu rỗng để không làm quá tải demo.
- Server có lúc trả 400 hoặc 500 khi quá tải, nên một lượt chạy vẫn có thể đỏ vì lý do này.
