# AIAutomation-BK02-VuNgocThaoNguyen

[![Playwright](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/workflows/playwright.yml/badge.svg)](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/workflows/playwright.yml)

Đây là bài cuối khoá AI Automation của mình, **Vũ Ngọc Thảo Nguyên**, đề tài **BK02**: viết test tự động cho trang [AnhTester Book](https://book.anhtester.com).

Bài tập trung vào phần tài khoản: đăng ký, đăng nhập, hồ sơ, đổi mật khẩu trên API và web, cộng thêm phần quản lý người dùng trên app Android. API và web dùng Playwright với TypeScript, Android dùng Appium.

Code và tài liệu chủ yếu do Claude Code viết. Mình đưa yêu cầu, đối chiếu với đề, quyết định chỗ nào phải sửa và tự chạy lại. Từng chặng ai làm gì, mình ghi ở [cuối trang](#ai-làm-gì-mình-làm-gì).

## Kết quả

Lượt chạy đủ bộ gần nhất là tối 02-01-2027. Trước đó, tối 01-01-2027 đã chạy đủ bộ hai lần liền, số PASS và FAIL đều giống nhau.

| | Test | TC |
|---|---:|---:|
| Tổng | 184 | 123 |
| PASS | 152 | 98 |
| FAIL (Outdated TC): Expected gốc đã cũ so với app | 27 | 20 |
| FAIL (Known Issue): lỗi đã có bug report, app chưa sửa | 5 | 5 |
| FAIL (Unexpected), BLOCKED, SKIPPED | 0 | 0 |

Pass rate là 152/184 (83%). Nếu loại 32 test FAIL đã ghi nhận ở trên thì là 152/152 (100%).

Hai loại FAIL cần giải thích thêm:

- **20 TC Outdated:** app đã thay đổi so với lúc bộ TC được viết, ví dụ trả mã lỗi khác. Mình giữ nguyên Expected gốc theo yêu cầu của đề, không sửa cho test xanh. Từng TC đều có căn cứ, chủ yếu từ Swagger, ghi ở [báo cáo review](docs/reviews/2027-01-01-review-testcases.md).
- **5 Known Issue**, mỗi lỗi có [bug report](docs/bugs/_book-api/README.md) riêng:

| TC | Lỗi | Severity | Priority | Status |
|---|---|---|---|---|
| 152 | Android: sửa user báo lỗi, không lưu | Critical | High (P1) | Open |
| 080 | API: cookie `accessToken` thiếu cờ bảo mật | Major | Medium (P2) | Open |
| 141 | Android: mở lại Add user vẫn hiện lỗi cũ | Minor | Medium (P2) | Open |
| 131 | Web: đăng nhập xong mất một phần URL | Minor | Low (P3) | Open |
| 188 | Web: trùng email ở My Profile báo sai câu đã quy định | Trivial | Low (P3) | New |

Ảnh màn hình của cả 26 test Android: [evidence Android](docs/evidence/android/README.md). Evidence của API và web nằm trong `reports` tải từ tab Actions.

![Allure Report](docs/images/allure-report.png)

Allure Report tính cả test fail đúng như đã khai báo là "Passed", nên con số 184 trong ảnh có gồm 32 test FAIL ở bảng trên.

Số TC theo từng phần:

| Phần | Số TC | Nội dung |
|---|---|---|
| API | 55 (41 High, 6 Critical) | AUTH, thêm vài TC về quyền sửa, xoá tài khoản |
| Web | 49 (37 High, 8 Critical) | AUTH |
| Android | 19 (16 High, 3 Critical) | USER |
| E2E | 2 kịch bản | API → Web → Android, và API → Web |

## Chạy thử

Máy cần có Node.js 22 trở lên và vào được `https://book.anhtester.com`. Không phải cài Allure Report.

```bash
npm ci
npx playwright install chromium
cp .env.example .env
npm test
```

`npm test` chạy API, web và E2E, mất khoảng 2–3 phút. File `.env` để nguyên như mẫu là chạy được, lúc đó mỗi lượt tự sinh mật khẩu cho tài khoản test. Nên điền `TEST_USER_PASSWORD` và `TEST_USER_NEW_PASSWORD`, để lỡ lượt chạy bị ngắt giữa chừng thì vẫn dọn được dữ liệu. Hai mật khẩu này phải **khác nhau**, ít nhất 6 ký tự, có chữ hoa và chữ thường.

Các lệnh khác:

| Muốn chạy | Lệnh |
|---|---|
| Từng nhóm | `npm run test:api`, `npm run test:web`, `npm run test:e2e` |
| Android và E2E ba nền tảng | `npm run test:mobile` |
| Tất cả, khoảng 11 phút | `npm run test:all` |
| Chỉ TC `@Smoke` | `npm run test:smoke` |
| Một TC | `npx playwright test -g TC_131` |

**Đổi số luồng:** sửa `WORKERS` trong `.env`, mặc định là 5. Cũng có thể gõ thẳng `WORKERS=2 npm test`. Riêng API không bao giờ quá 3 luồng vì server dùng chung.

**Chạy Android** thì cần thêm Android SDK (`ANDROID_HOME`), JDK 17 trở lên, một emulator hoặc máy thật đang bật và đã cài app Book. File APK có trong bộ kit khoá học, không để trong repo. Appium đã có sẵn sau `npm ci`.

## Xem report

```bash
npm run report
```

Lệnh này tạo Allure Report từ lượt chạy gần nhất rồi mở trên trình duyệt. Muốn xem report của Playwright thì chạy `npm run report:html`.

Trên GitHub, vào tab Actions, chọn một lượt chạy rồi tải `reports` ở cuối trang. CI chạy API, web và E2E khi push, khi có pull request, khi bấm chạy tay và mỗi sáng thứ Hai. Android chỉ chạy trên máy cá nhân.

## Trong repo có gì

```
src/
  api/          gọi API, kèm schema để kiểm response
  pages/        Page Object, mỗi trang web một file
  screens/      Screen Object, mỗi màn hình Android một file
  fixtures/     chuẩn bị dữ liệu, chụp ảnh cuối test, dọn dẹp
  setup/        dọn dữ liệu sót, sinh bảng truy vết
  utils/        đọc .env, ghi log, sinh dữ liệu, đánh dấu lỗi đã biết
  tests/        api · web · mobile · e2e
test-data/      dữ liệu JSON cho các test chạy nhiều trường hợp
docs/           bộ TC được cấp, yêu cầu, bảng truy vết, bug, báo cáo
memories/       kiến thức dự án cho AI, bắt đầu từ MEMORY.md
.claude/        rules, commands và skill đã chỉnh cho dự án
capabilities.json  cấu hình Appium
.mcp.json       cấu hình MCP, xem bên dưới
reports/        kết quả chạy, không commit
```

Tài liệu nên xem:

- [Báo cáo tổng kết](docs/final-report.md): kết quả chi tiết và những gì còn hạn chế
- [TC nào được chọn, TC nào bị loại và vì sao](docs/automation-case-selection.md)
- [Bảng truy vết từ yêu cầu đến kết quả](docs/traceability/_book-api/traceability_matrix.md), tách riêng cho [AUTH](docs/traceability/_book-api/auth/traceability_matrix_auth.md) và [USER](docs/traceability/_book-api/user/traceability_matrix_user.md)
- [Review code](docs/reviews/2027-01-01-review-code.md) và [ghi chú bảo trì](docs/maintenance/2027-01-01-bao-tri.md)
- [Khảo sát app Android bằng Appium MCP](docs/mobile-survey-appium-mcp.md)
- [Đã chỉnh gì so với bộ kit gốc](.claude/CUSTOMIZATION.md)

## Vài quy ước khi viết test

- Mỗi test gắn với mã TC gốc. Gõ sai mã là báo lỗi ngay, chưa kịp chạy.
- Test không chứa locator. Locator nằm trong Page Object, ưu tiên `getByRole`, rồi `getByLabel`, rồi `getByTestId`.
- Mỗi test chia ba bước: chuẩn bị, thao tác, kiểm tra. Tên bước viết tiếng Việt để đọc report cho dễ.
- Không chờ cứng theo giây, không tự chạy lại test đỏ.
- Gặp lỗi đã biết thì giữ nguyên kỳ vọng, chỉ đánh dấu bằng `knownBug()` và gắn link bug.

## Dữ liệu test

Trang Book là hệ thống dùng chung, nên bài chỉ đụng vào dữ liệu do chính nó tạo ra.

Mỗi test tự đăng ký tài khoản riêng rồi xoá khi xong. Tài khoản chính tên `Nguyen01_a`, tài khoản phụ tên `Nguyen02_b`, email có thêm mã phía sau để không trùng, ví dụ `nguyen01_a_k7q2x9f3a@auto.test`. Hai tài khoản cố định `Nguyen01` và `Nguyen02` của mình không bị test đụng tới.

Muốn kiểm xem còn sót gì không:

```bash
npm run cleanup -- --check
```

Có một chỗ không gọi server thật: các con số thống kê ở Dashboard được trả về rỗng và ảnh bìa sách không được tải. Khi chạy song song, mấy phần này làm server quá tải. Các request đăng ký, đăng nhập, hồ sơ vẫn tới server thật.

## MCP (không bắt buộc)

[.mcp.json](.mcp.json) khai báo hai công cụ để AI nhìn được giao diện thật khi viết hoặc sửa test. Chạy test và CI thì không cần.

- `playwright` cho web, cần Google Chrome.
- `appium-mcp` cho Android, cần `ANDROID_HOME` và emulator đang bật, đã cài app Book.

Mở Claude Code ở thư mục này, đồng ý dùng server khi được hỏi, rồi nhắn chẳng hạn: "dùng playwright mcp mở trang Sign in và liệt kê các ô nhập".

## Đã kiểm những gì

| Kiểm gì | Kết quả |
|---|---|
| Mình tự chạy `npm test`, 09:32 ngày 01-01-2027 | 158 test trong 1,5 phút: 129 PASS, 29 FAIL đã ghi nhận, 0 FAIL (Unexpected) |
| Mình tự mở report bằng `npm run report`, 09:35 | Mở được |
| API, web và E2E API → Web, AI chạy 2 lượt liền | 82 + 75 + 1 test, 0 FAIL (Unexpected) |
| Android và E2E ba nền tảng, AI chạy 2 lượt liền trên emulator Android 14 | 26 test, 0 FAIL (Unexpected) |
| App Android thỉnh thoảng kẹt lúc mở | Đã sửa. Trước khi sửa 5/5 lần có nguy cơ, sau khi sửa 0/8 |
| Locator Android, kiểm lại bằng Appium MCP | [26 locator đều đúng](docs/mobile-survey-appium-mcp.md) |
| Truy vết (`npm run rtm`) | 123 TC, 132 cặp REQ–TC, không đứt chỗ nào |
| Dữ liệu sót trên demo | 0 người dùng |
| Mật khẩu, token trong repo | Chỉ có mật khẩu mẫu nằm sẵn trong bộ TC được cấp |
| CI | [Lượt #21 xanh](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/runs/53171554457), tải được report |

## AI làm gì, mình làm gì

| Chặng | AI làm | Mình làm |
|---|---|---|
| 0. Bộ kit | Viết lại `CLAUDE.md`, rules, commands và skill theo Playwright và app Book | Gửi yêu cầu của đề, đối chiếu rồi yêu cầu bổ sung phần thiếu |
| 1. Memories | Viết 13 file kiến thức, cập nhật khi gặp lỗi mới | Gửi yêu cầu của đề, đối chiếu rồi yêu cầu bổ sung phần thiếu |
| 2. Chọn TC | Lập danh sách TC chọn và loại, kèm lý do | Đối chiếu thang điểm, yêu cầu làm phần này. Sau đó yêu cầu thêm TC 152 và 153 |
| 3. Framework | Viết phần gọi API, Page Object, Screen Object, fixture. Che token và mật khẩu bị lộ trong report | So repo với cấu trúc đề yêu cầu, yêu cầu bổ sung các mục thiếu |
| 4. Viết test | Viết test API, web, Android, E2E. Có lúc đổi kỳ vọng của 20 TC theo app, sau phải trả lại | **Yêu cầu trả 20 TC đó về Expected gốc** theo quy định của đề. Chọn cách đặt tên dữ liệu `Nguyen01_a`, `Nguyen02_b`. Yêu cầu làm Android và Appium MCP |
| 5. Review code | Viết báo cáo review. Sửa `TC_160` sai luồng và một chỗ ở `TC_137` có thể đạt giả | Đối chiếu thang điểm, yêu cầu làm chặng này |
| 6. Chạy và xử lý test đỏ | Tìm nguyên nhân, viết bug report. Giảm tải cho server thay vì bật chạy lại, sửa lỗi app Android kẹt lúc mở | **Tự chạy lại `npm test`**. Hỏi lý do khi lượt chạy lâu bất thường |
| 7. Bảo trì | Ghi trước và sau của hai thay đổi có thật | Đối chiếu thang điểm, yêu cầu làm chặng này |
| 8. Report, CI | Cấu hình Allure Report và GitHub Actions | Tạo repo, **tự mở report**, đặt GitHub Secrets và **tự chạy CI**. [Lượt #20](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/runs/53170416004) đỏ sau khi thêm mật khẩu test, đổi lại secrets thì [lượt #21](https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen/actions/runs/53171554457) xanh |
| 9. Truy vết | Sinh bảng truy vết và cột Automation, không đổi nội dung TC gốc | Đối chiếu với yêu cầu của đề |
| 10. Trình bày | Viết README và báo cáo từ số liệu chạy thật | Đối chiếu bài với đề và thang điểm, sửa README trên GitHub, yêu cầu viết lại cho dễ đọc |
