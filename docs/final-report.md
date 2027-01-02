# Báo cáo tổng kết BK02

Số liệu lấy từ các lượt chạy thật trên máy ngày 01-01 và 02-01-2027, Android chạy trên emulator. Truy vết từng TC: [traceability_matrix.md](traceability/_book-api/traceability_matrix.md).

## 1. Các lượt chạy

Cả bộ (`npm run test:all`: API, Web, E2E, Android) chạy 2 lượt liên tiếp ngày 01-01-2027. Ngày 02-01-2027 chạy lại sau khi kết luận 21 TC lệch và sửa `BK_AUTH_TC_145`. RTM lấy từ lượt 3.

| Lượt | Bắt đầu (+07) | Nhóm | Total | PASS | FAIL đã ghi nhận | FAIL (Unexpected) | Thời gian cả lượt |
|---|---|---|---:|---:|---:|---:|---:|
| 1 | 01-01, 21:58 | API · Web · E2E | 158 | 129 | 29 | 0 | 11,0 phút |
| 1 | 01-01, 21:58 | Android | 26 | 23 | 3 | 0 | |
| 2 | 01-01, 22:09 | API · Web · E2E | 158 | 129 | 29 | 0 | 11,4 phút |
| 2 | 01-01, 22:09 | Android | 26 | 23 | 3 | 0 | |
| 3 | 02-01, 21:29 | API · Web · E2E | 158 | 129 | 29 | 0 | 12,9 phút |
| 3 | 02-01, 21:29 | Android | 26 | 23 | 3 | 0 | |
| 4 | 02-01, 21:42 | API · Web · E2E | 158 | 129 | 29 | 0 | 1,5 phút |

Chạy cùng lúc tối đa 5 luồng, riêng API 3, Android 1.

- **FAIL đã ghi nhận ở lượt 3:** 32 test. Gồm 27 test FAIL (Outdated TC) của 20 TC ở mục 4, và 5 test FAIL (Known Issue): TC_080, TC_131, TC_141, TC_152, TC_188. Assert giữ nguyên. Playwright và Allure Report hiện các test này là "passed" vì chúng fail đúng như đã khai báo.
- **Học viên chạy lại** `npm test` lúc 09:32 ngày 01-01 (không gồm Android): 158 test trong 1,5 phút, 129 PASS, 29 FAIL đã ghi nhận.
- **Pass rate:** 152/184 test (83%), 98/123 TC (80%). Nếu loại các FAIL đã ghi nhận: 152/152 test.
- **BLOCKED:** 0. **SKIPPED:** 0. Không retry.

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

- **Open, Test Result FAIL:** `BK_USER_TC_152` ([bug](bugs/_book-api/user/mobile/BUG_user_1798740005_TC152.md), Android), `BK_USER_TC_141` ([bug](bugs/_book-api/user/mobile/BUG_user_1798740004_TC141.md), Android), `BK_AUTH_TC_080` ([bug](bugs/_book-api/auth/api/BUG_auth_1798740001_TC080.md)) và `BK_AUTH_TC_131` ([bug](bugs/_book-api/auth/web/BUG_auth_1798740002_TC131.md)).
- **Verified, Test Result PASS:** `062`, `075` (F-19, [bug](bugs/_book-api/auth/api/BUG_auth_1798740003_TC062.md)), `090`, `098`, `099`, `102`, `103`, `104`, `154`, `176`, `183`, `190`. Xem [danh mục bug](bugs/_book-api/README.md).

| Bug | Severity | Priority | Status |
|---|---|---|---|
| TC_152: Update user không lưu (Android) | Critical | High (P1) | Open |
| TC_080: cookie `accessToken` thiếu cờ bảo mật | Major | Medium (P2) | Open |
| TC_141: Add user còn hiện lỗi cũ (Android) | Minor | Medium (P2) | Open |
| TC_131: mất query sau đăng nhập | Minor | Low (P3) | Open |
| TC_188: My Profile báo trùng email sai câu đã quy định (không có tag `@KnownBug` gốc) | Trivial | Low (P3) | New |

## 4. TC Outdated

20 TC giữ đúng Expected gốc nhưng app trả khác, vì ứng dụng đã đổi sau khi bộ TC được viết. Test Result là **FAIL (Outdated TC)**, không phải bug. Căn cứ từng TC, chủ yếu từ Swagger: [báo cáo review](reviews/2027-01-01-review-testcases.md). TC thứ 21 từng bị lệch, `BK_AUTH_TC_188`, được kết luận là bug và đã có bug report.

Ở những TC này, phần không bị lệch được kiểm trước, rồi mới tới assertion theo Expected gốc. `BK_AUTH_TC_145` trước đây dừng ở bước chọn Division, từ 02-01-2027 đã kiểm hết luồng địa chỉ.

## 5. Giới hạn

- Module BOOK ngoài phạm vi. TC chọn và loại: [automation-case-selection.md](automation-case-selection.md).
- Android chỉ chạy trên một emulator (Android 14, 1080×2400) ở máy cá nhân, không chạy trên CI. Ảnh của 26 test: [evidence Android](evidence/android/README.md). Máy gập nắp thì lượt chạy hỏng.
- `BK_AUTH_TC_134`, `BK_USER_TC_155` (tài khoản bị khoá) chưa làm vì sẽ để lại tài khoản không xoá được trên demo.
- `BK_USER_TC_141` mới kiểm phần Add user, chưa kiểm phần mở Update user sau đó.
- `BK_USER_TC_098` mới tự động hoá biến thể trùng email người khác.
- Test Web thay các API thống kê ở Dashboard bằng dữ liệu rỗng để không làm quá tải demo.
- Server có lúc trả 400 hoặc 500 khi quá tải, nên một lượt chạy vẫn có thể đỏ vì lý do này.
