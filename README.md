# AIAutomation-BK02-VuNgocThaoNguyen

[![Playwright](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/workflows/playwright.yml/badge.svg)](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/workflows/playwright.yml)

Kiểm thử tự động API, Web, Android và E2E cho [AnhTester Book](https://book.anhtester.com): Playwright + TypeScript, Appium (WebdriverIO) cho Android.
Đề tài **BK02** · Học viên **Vũ Ngọc Thảo Nguyên** · Mã dữ liệu `Nguyen01` (tài khoản chính), `Nguyen02` (tài khoản phụ).

| Phần | Đã tự động | Ghi chú |
|---|---|---|
| API | 55 TC (41 High, 6 Critical) | AUTH và quyền sở hữu tài khoản ở USER |
| Web | 49 TC (37 High, 8 Critical) | AUTH |
| Android | 19 TC (16 High, 3 Critical) | USER |
| E2E | 2 kịch bản | API → Web → Android, và API → Web |

**Số liệu lượt chạy gần nhất (01-01-2027), 2 lượt liên tiếp cho kết quả như nhau:**

| | Test | TC |
|---|---:|---:|
| Tổng | 184 | 123 |
| Đạt đúng Expected gốc | 152 | 98 |
| App lệch Expected gốc, chờ xác nhận ([danh sách](docs/reviews/2027-01-01-review-testcases.md)) | 28 | 21 |
| `@KnownBug` còn lỗi (TC 080, 131, 141, 152) | 4 | 4 |
| Đỏ ngoài dự kiến, chập chờn, skip | 0 | 0 |

**Pass rate: 152/152 (100%)** khi không tính lỗi dự kiến. Tính trên toàn bộ test: 152/184 (83%). Thời gian: API, Web, E2E khoảng 2–3 phút; cả bộ có Android khoảng 11 phút.

![Report Allure](docs/images/allure-report.png)

Ảnh của lượt chạy đủ bộ lúc 22:09 (`npm run test:all`). Allure đếm cả lỗi dự kiến là "Passed", nên số 184 trong ảnh gồm 32 test không đạt Expected gốc ở bảng trên.

Kết quả và giới hạn: [docs/final-report.md](docs/final-report.md) · Truy vết: [REQ → TC → script → kết quả](docs/traceability/_book-api/traceability_matrix.md) · Bug: [docs/bugs](docs/bugs/_book-api/README.md)

RTM module: [AUTH](docs/traceability/_book-api/auth/traceability_matrix_auth.md) · [USER](docs/traceability/_book-api/user/traceability_matrix_user.md)

Thêm: [TC chọn và loại](docs/automation-case-selection.md) · [Review bộ TC: 21 TC lệch bản gốc](docs/reviews/2027-01-01-review-testcases.md) · [Khảo sát Appium MCP](docs/mobile-survey-appium-mcp.md) · [Review code](docs/reviews/2027-01-01-review-code.md) · [Bảo trì](docs/maintenance/2027-01-01-bao-tri.md) · [Đã chỉnh bộ Skills](.claude/CUSTOMIZATION.md)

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

## MCP cho AI khảo sát (không bắt buộc)
[.mcp.json](.mcp.json) khai báo hai server để AI xem giao diện thật khi viết hoặc sửa test. **Chạy test và CI không cần MCP.**

| Server | Dùng cho | Cần có |
|---|---|---|
| `playwright` | Web | Google Chrome |
| `appium-mcp` | App Android | `ANDROID_HOME`, emulator đang bật và đã cài app Book |

1. Mở Claude Code ở thư mục này và đồng ý dùng server khi được hỏi.
2. Yêu cầu, ví dụ: "dùng playwright mcp mở trang Sign in và liệt kê các ô nhập", hoặc "dùng appium-mcp mở app Book và liệt kê các nút ở tab User".

Output lưu ở `reports/playwright-mcp/` và `reports/appium-mcp/`, không commit.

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
.mcp.json       Cấu hình Playwright MCP và Appium MCP cho Claude Code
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
- Dữ liệu test mang tên `Nguyen01_a` (tài khoản A) hoặc `Nguyen02_b` (tài khoản B). Email kèm mã chống trùng, VD `nguyen01_a_k7q2x9f3a@auto.test`. Dữ liệu được xoá sau từng test.
- Lỗi đã biết: `knownBug()` giữ nguyên assert, chỉ đánh dấu lỗi dự kiến khi đúng triệu chứng, và gắn link bug.

## Tôn trọng demo dùng chung
- Chỉ tạo, sửa, xoá tài khoản do chính test tạo. Kiểm dữ liệu sót: `npm run cleanup -- --check`.
- Test Web trả dữ liệu rỗng cho các API **thống kê ở Dashboard** và bỏ ảnh bìa sách, vì chúng làm server quá tải khi chạy song song. Request của AUTH vẫn tới server thật.

## Các mục đã chạy và kiểm tra (01-01-2027)

| Mục | Cách kiểm | Kết quả |
|---|---|---|
| **Học viên tự chạy lại** API, Web, E2E | `npm test`, 01-01-2027 09:32 | 158 test trong 1,5 phút: 129 đạt đúng Expected gốc, 27 lệch TC gốc, 2 lỗi đã biết, 0 đỏ ngoài dự kiến |
| **Học viên tự mở report** | `npm run report`, 01-01-2027 09:35 | Report Allure tạo và mở được |
| Kiểm kiểu TypeScript | `npm run typecheck` | Không lỗi |
| API (55 TC) | `npm test`, 2 lượt liên tiếp, 3 luồng | 82 test, không có test đỏ ngoài dự kiến |
| Web (49 TC) | `npm test`, 2 lượt liên tiếp | 75 test, không có test đỏ ngoài dự kiến |
| E2E API → Web | `npm test`, 2 lượt liên tiếp | 1 test, đạt |
| Android (19 TC) và E2E ba nền tảng | `npm run test:mobile`, 2 lượt liên tiếp trên emulator Android 14 | 26 test, không có test đỏ ngoài dự kiến |
| Lỗi chập chờn khi mở app Android | So cách mở app cũ và mới qua Appium, đếm trong logcat | Trước 5/5 lần có nguy cơ, sau 0/8. Hai lượt chạy sau đó không gặp |
| Locator Android | Appium MCP | [26 locator đều đúng](docs/mobile-survey-appium-mcp.md) |
| 21 TC lệch bản gốc | Assert theo Expected gốc | App trả khác, [chờ xác nhận](docs/reviews/2027-01-01-review-testcases.md) |
| `@KnownBug` | Assert theo Expected gốc | TC 080, 131, 141, 152 còn lỗi, [có bug report](docs/bugs/_book-api/README.md) |
| Dữ liệu test còn sót | `npm run cleanup -- --check` | 0 người dùng |
| Truy vết REQ → TC → kết quả | `npm run rtm` | 123 TC, 132 cặp REQ-TC, không đứt |
| Report Allure | `npm run report:generate` | Tạo được, có ảnh ở đầu trang |
| Mật khẩu, token trong repo | Quét nội dung thay đổi trước khi push | Chỉ có mật khẩu mẫu nằm sẵn trong bộ TC được cấp |
| CI GitHub Actions | Push lên `main` | [Xanh, report tải được](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/runs/53072440945) |

## AI sinh gì, đã kiểm và sửa gì

| Chặng | AI sinh | AI kiểm, sửa | Học viên kiểm, sửa, quyết định |
|---|---|---|---|
| 0. Bộ kit | `CLAUDE.md`, rules, commands, skill | Viết lại theo Playwright TS và app Book, ghi ở `.claude/CUSTOMIZATION.md` | Gửi yêu cầu của đề, đối chiếu và yêu cầu bổ sung phần thiếu |
| 1. Memories | 13 file kiến thức | Cập nhật theo lỗi gặp thật | Gửi yêu cầu của đề, đối chiếu và yêu cầu bổ sung phần thiếu |
| 2. Chọn case | Danh sách TC chọn và loại | Đối chiếu để mọi TC trong gói đều được tính | Đối chiếu thang điểm từng chặng, yêu cầu làm phần chọn và loại TC |
| 3. Framework | Client API, Page/Screen Object, fixture | Phát hiện lộ token và mật khẩu test trong report, đã che | Đối chiếu repo với cấu trúc nộp bài của đề, yêu cầu bổ sung các mục thiếu |
| 4. Script | Test API, Web, Android, E2E | Khảo sát trang và app thật, kiểm lại locator Android bằng Appium MCP sau khi viết script. Bỏ mã TC tự đặt. Từng đổi assert của 20 TC theo app, sau đó trả về Expected gốc | Chọn mã dữ liệu `Nguyen01`/`Nguyen02`, yêu cầu liệt kê file và dòng đã đổi trước khi commit. Yêu cầu làm Android và Appium MCP theo đề. **Yêu cầu trả 20 TC về Expected gốc theo quy định của đề** |
| 5. Review code | Báo cáo review | Bắt được `TC_160` sai luồng, một assert ở `TC_137` có thể đạt giả | Đối chiếu thang điểm, yêu cầu làm chặng review |
| 6. Chạy, xử lý đỏ | Phân tích lỗi, bug report | Tìm ra Dashboard làm server quá tải, giảm tải thay vì bật retry. Máy ngủ làm test Android đỏ giả. Sửa lỗi chập chờn khi mở app Android (`resetApp()`) | **Tự chạy lại `npm test`** lúc 09:32: 158 test, 0 đỏ ngoài dự kiến. Hỏi lý do lượt chạy lâu |
| 7. Bảo trì | Ghi chú trước/sau | Lấy từ hai thay đổi xảy ra thật | Đối chiếu thang điểm, yêu cầu làm phần bảo trì |
| 8. Report, CI | Allure, GitHub Actions | Sửa link bug bị đảo, kiểm CI xanh | Tạo repo, đổi tên đúng quy ước. **Tự mở report Allure** bằng `npm run report`. Đặt email tài khoản vào GitHub Secrets và **tự chạy workflow trên GitHub Actions**, [lượt #10 xanh](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/runs/53078590526) |
| 9. Truy vết | RTM sinh tự động, cột Automation Script | Kiểm không có REQ bị đứt, không đổi cột gốc. Đã cập nhật RTM module AUTH và USER; BOOK ngoài gói | Đối chiếu yêu cầu chuỗi truy vết của đề |
| 10. Trình bày | README, báo cáo | Lấy số liệu từ hai lượt chạy thật | Đối chiếu bài với yêu cầu và thang điểm của đề, **tự sửa README trên GitHub** |
