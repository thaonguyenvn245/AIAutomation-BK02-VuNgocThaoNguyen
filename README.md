# AIAutomation-BK02-VuNgocThaoNguyen

[![Playwright](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/workflows/playwright.yml/badge.svg)](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/workflows/playwright.yml)

Kiểm thử tự động API, Web, Android và E2E cho [AnhTester Book](https://book.anhtester.com): Playwright + TypeScript, Appium (WebdriverIO) cho Android.
Đề tài **BK02** · Học viên **Vũ Ngọc Thảo Nguyên** · Mã dữ liệu `Nguyen01` (tài khoản chính), `Nguyen02` (tài khoản phụ).

| Phần | Đã tự động | Ghi chú |
|---|---|---|
| API | 55 TC (41 High, 6 Critical) | AUTH và quyền sở hữu tài khoản ở USER |
| Web | 49 TC (37 High, 8 Critical) | AUTH |
| Android | 17 TC (16 High, 1 Critical) | USER |
| E2E | 2 kịch bản | API → Web → Android, và API → Web |

**Số liệu lượt chạy gần nhất (01-01-2027):** 182 test, đạt 182/182 trong khoảng 10 phút, 2 lượt liên tiếp. 3 test là lỗi dự kiến (TC 080, 131, 141). Không retry, không skip.

![Report Allure](docs/images/allure-report.png)

Kết quả và giới hạn: [docs/final-report.md](docs/final-report.md) · Truy vết: [REQ → TC → script → kết quả](docs/traceability/_book-api/traceability_matrix.md) · Bug: [docs/bugs](docs/bugs/_book-api/README.md)

Thêm: [TC chọn và loại](docs/automation-case-selection.md) · [Review code](docs/reviews/2027-01-01-review-code.md) · [Bảo trì](docs/maintenance/2027-01-01-bao-tri.md) · [Đã chỉnh bộ Skills](.claude/CUSTOMIZATION.md)

## Cần có trước
- Node.js 22 trở lên và npm
- Mạng vào được `https://book.anhtester.com`

Không cần cài Allure. API, Web, E2E không cần Java.

**Android** cần thêm: Android SDK (`ANDROID_HOME`), JDK 17+, một emulator hoặc máy thật đang chạy, và APK `com.anhtester.book` đã cài (file APK nằm trong bộ kit khoá học, không nằm trong repo). Appium và UiAutomator2 đã cài sẵn trong `npm ci`.

## Cài đặt
```bash
npm ci
npx playwright install chromium
cp .env.example .env
```
Chạy được ngay với `.env` mẫu. `TEST_USER_PASSWORD` để trống thì mỗi lượt tự sinh mật khẩu cho tài khoản test. Nên điền một giá trị (ít nhất 6 ký tự, có chữ hoa và chữ thường) để dọn được dữ liệu nếu lượt chạy bị ngắt giữa chừng.

## Chạy test
| Lệnh | Chạy |
|---|---|
| `npm test` | API, Web, E2E (không cần thiết bị; CI chạy lệnh này) |
| `npm run test:api` · `test:web` · `test:e2e` | Từng nhóm |
| `npm run test:mobile` | Android và E2E ba nền tảng (cần emulator) |
| `npm run test:all` | Tất cả |
| `npm run test:smoke` | TC gắn `@Smoke` |
| `npx playwright test -g TC_131` | Một TC |

**Đổi số luồng:** sửa `WORKERS` trong `.env` (mặc định 5), hoặc `WORKERS=2 npm test`. Riêng API không bao giờ quá 3 luồng.

## Mở report
```bash
npm run report
```
Tạo và mở Allure từ lượt chạy gần nhất. Report HTML của Playwright: `npm run report:html`. Trên GitHub: tab Actions → chọn lượt chạy → tải artifact `reports`.

## Cấu trúc
```
src/
  api/          BaseClient, AuthClient, UserClient; models/ chứa schema và kiểu dữ liệu
  pages/        Page Object: BasePage và từng trang
  screens/      Screen Object Android: BaseScreen, Login, UserList, UserDialog
  fixtures/     base.fixture (report, dữ liệu, dọn dẹp) · web.fixture (Page Object, ảnh cuối)
  setup/        global setup/teardown, dọn dữ liệu, sinh RTM
  utils/        env.config, logger, step, TestDataGenerator, tcCatalog, knownBug, apiAssert
  tests/        api/<module> · web/<module> · mobile/<module> · e2e/<module>
capabilities.json  Cấu hình Appium
test-data/      JSON cho test data-driven
docs/           Bộ TC được cấp, requirements, traceability, bugs, báo cáo
memories/       Kiến thức dự án cho AI, bắt đầu từ MEMORY.md
.claude/        Rules, commands và skill đã viết theo stack này
reports/        Mọi output khi chạy, không commit
```

## Quy ước
- Mỗi test gắn TC ID gốc qua `tc()`. Mã không có trong bộ TC sẽ báo lỗi ngay khi nạp.
- Locator chỉ nằm trong Page Object, theo thứ tự `getByRole` → `getByLabel` → `getByTestId`.
- Mỗi test gồm các bước Arrange / Act / Assert, tên tiếng Việt.
- Không hard sleep, không retry, không dùng chung tài khoản giữa các test.
- Dữ liệu test mang tên `BK02_Nguyen01_<lượt chạy>_<nhãn>_<ngẫu nhiên>` và được xoá sau từng test.
- Lỗi đã biết: `knownBug()` giữ nguyên assert, chỉ đánh dấu lỗi dự kiến khi đúng triệu chứng, và gắn link bug.

## Tôn trọng demo dùng chung
- Chỉ tạo, sửa, xoá tài khoản do chính test tạo. Kiểm dữ liệu sót: `npm run cleanup -- --check`.
- Test Web trả dữ liệu rỗng cho các API **thống kê ở Dashboard** và bỏ ảnh bìa sách, vì chúng làm server quá tải khi chạy song song. Request của AUTH vẫn tới server thật.

## AI sinh gì, đã kiểm và sửa gì

AI dùng: Claude Code. Cột "AI tự kiểm, sửa" là việc AI làm. Cột "Học viên" chỉ ghi việc học viên thật sự đã làm, "chưa ghi" nghĩa là chưa có.

| Chặng | AI sinh | AI tự kiểm, sửa | Học viên kiểm, sửa |
|---|---|---|---|
| 0. Bộ kit | `CLAUDE.md`, rules, commands, skill | Viết lại theo Playwright TS và app Book, ghi ở `.claude/CUSTOMIZATION.md` | chưa ghi |
| 1. Memories | 13 file kiến thức | Cập nhật theo lỗi gặp thật | chưa ghi |
| 2. Chọn case | Danh sách TC chọn và loại | Đối chiếu để mọi TC trong gói đều được tính | chưa ghi |
| 3. Framework | Client API, Page/Screen Object, fixture | Phát hiện lộ token và mật khẩu test trong report, đã che | Đối chiếu repo với cấu trúc nộp bài, phát hiện thiếu nhiều mục, yêu cầu làm lại |
| 4. Script | Test API, Web, Android, E2E | Khảo sát trang và app thật. Đổi assert của 20 TC theo hành vi hiện hành, có ghi kỳ vọng gốc. Bỏ mã TC tự đặt | Đặt mã dữ liệu `Nguyen01`/`Nguyen02`, yêu cầu xem file và dòng đã đổi; yêu cầu làm đủ Android |
| 5. Review code | Báo cáo review | Bắt được `TC_160` sai luồng, một assert ở `TC_137` có thể đạt giả | chưa ghi |
| 6. Chạy, xử lý đỏ | Phân tích lỗi, bug report | Tìm ra Dashboard làm server quá tải, giảm tải thay vì bật retry. Máy ngủ làm test Android đỏ giả | chưa ghi |
| 7. Bảo trì | Ghi chú trước/sau | Lấy từ hai thay đổi xảy ra thật | chưa ghi |
| 8. Report, CI | Allure, GitHub Actions | Sửa link bug bị đảo, kiểm CI xanh | Đổi tên repo đúng quy ước |
| 9. Truy vết | RTM sinh tự động | Kiểm không có REQ bị đứt. Chưa cập nhật 3 RTM module được cấp | chưa ghi |
| 10. Trình bày | README, báo cáo | Lấy số liệu từ hai lượt chạy thật | Đưa yêu cầu và thang điểm của đề để đối chiếu lại |
