# Kế hoạch Appium Android cho module USER (BK02)

> **Đã thực hiện ngày 01-01-2027.** Đây là kế hoạch ban đầu, giữ lại để đối chiếu. Code ở `src/screens/`, `src/tests/mobile/`. Những gì khác kế hoạch: xem [app-book-appium.md](../memories/mobile/app-book-appium.md). Cờ `E2E_KEEP_USER` ở mục 2 đã bỏ vì E2E nay chạy cả ba nền tảng trong một test.

Trạng thái lúc viết: **kế hoạch, chưa chạy trên thiết bị**. Locator và hành vi app lấy từ khảo sát ngày 26-09-2026 và 20-10-2026 trong [requirements USER Mobile](requirements/_book-api/user/mobile/requirements_user_mobile.md). Server đã đổi từ đó, nên cần kiểm lại bằng Appium Inspector trước khi viết code.

## 1. Môi trường

| Mục | Giá trị |
|---|---|
| App | `com.anhtester.book`, activity `.MainActivity`, bản `1.0 (versionCode 1)` |
| Loại | Hybrid (Capacitor). Test bằng context `NATIVE_APP`: khảo sát không thấy context `WEBVIEW_*` |
| Thiết bị chuẩn | Emulator `Pixel_10_Pro_XL`, Android 17, `1344×2992`, dọc, `en-US` |
| Driver | Appium 2 + UiAutomator2. Đề xuất client WebdriverIO (TypeScript) |

```json
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "Pixel_10_Pro_XL",
  "appium:appPackage": "com.anhtester.book",
  "appium:appActivity": ".MainActivity",
  "appium:noReset": true
}
```

## 2. Dữ liệu từ bước Web

```bash
E2E_KEEP_USER=1 npm run test:e2e
```

Lệnh này tạo một user, cập nhật hồ sơ trên Web và ghi `reports/e2e-user-created.json` (`id`, `email`, `name`, `phone`, `address`). Mật khẩu là `TEST_USER_PASSWORD` trong `.env`, không ghi vào file.

- Không bật `E2E_KEEP_USER=1` thì user bị xoá ngay sau test.
- Lượt Playwright sau ghi đè file này, nên chạy Appium trước.
- Chạy xong Appium thì dọn bằng `npm run cleanup`.
- Kiểm `keptForAndroid === true` ở đầu lượt Appium, nếu không thì dừng.

```ts
import { readFileSync } from 'node:fs';

const { user, keptForAndroid } = JSON.parse(readFileSync('reports/e2e-user-created.json', 'utf8'));
if (!keptForAndroid) throw new Error('Chạy lại: E2E_KEEP_USER=1 npm run test:e2e');
```

## 3. Cách chọn phần tử

Thứ tự ưu tiên:

1. **Accessibility id** (`~`, tức `content-desc`). App có rất ít: chủ yếu nút phân trang (`~page 1`, `~Go to next page`, `~Go to previous page`).
2. **`resource-id` ổn định** qua UiSelector: `add-filter`, `clear-filter`, `remove`, `dialog-delete-cancel`, `dialog-delete-action`, `address-division`, `address-ward`, `address`.
3. **UiSelector theo chữ hoặc class**. `resource-id` của ô Name, Phone, Email tự sinh, không dùng.

```ts
const ui = (selector: string) => $(`android=new UiSelector().${selector}`);

const userTab    = () => ui('text("User")');
const searchBox  = () => ui('className("android.widget.EditText").instance(0)');
const editText   = (n: number) => ui(`className("android.widget.EditText").instance(${n})`);
const byId       = (id: string) => ui(`resourceId("${id}")`);
const textExact  = (value: string) => ui(`text("${value}")`);
```

- XPath `//android.widget.EditText` đôi lúc không trả phần tử trong WebView, nên dùng UiSelector.
- Chỉ số `instance(n)` trong hộp thoại phải xác nhận bằng Inspector.
- Nút ⋮ và icon lọc không có nhãn: tìm nút cùng hàng với `TextView` chứa email. Nên đề nghị dev thêm `aria-label`.
- `data-testid` của web không dùng được ở `NATIVE_APP`.

## 4. Quy tắc chung

- Khởi động lại app trước mỗi TC mở hộp thoại (lỗi `REQ-BK-USER-124`: lỗi cũ còn dính):
  ```ts
  await driver.terminateApp('com.anhtester.book');
  await driver.activateApp('com.anhtester.book');
  ```
- Chờ theo điều kiện (`waitForDisplayed`, `waitUntil`), không `sleep` cố định.
- Vuốt ngang bảng và vùng lọc bằng `mobile: swipeGesture` cho tới khi thấy phần tử.
- Ẩn bàn phím chỉ khi `driver.isKeyboardShown()` đúng. Bấm Back lúc bàn phím đã đóng sẽ về Dashboard.
- Tìm dòng bằng email của test, không dựa vào vị trí (danh sách sắp theo `Updated`).
- Danh sách chứa dữ liệu thật của người khác: luôn lọc theo email test trước khi chụp màn hình.

## 5. Bộ TC đề xuất

App không có màn hình chi tiết user riêng. "Xem chi tiết" là vuốt ngang đọc các cột của dòng, hoặc mở `Update user` rồi bấm `Cancel`.

User trong artifact ký hiệu là `E2E`. Trong TC 121, 130 và 116, dữ liệu gốc `U-M2` được thay bằng `E2E`.

### Đợt 1: 11 TC High, không ghi dữ liệu

| TC | Trạng thái app | Bước chính | Assert chính |
|---|---|---|---|
| `BK_USER_TC_150` | Khách | Tab `User`, vuốt tới cột cuối | 5 dòng, có phân trang, đủ cột |
| `BK_USER_TC_151` | Khách | Nhìn tiêu đề và mép phải từng dòng | Không có `New user`, không có nút ⋮ |
| `BK_USER_TC_108` | Đăng nhập | Tab `User` | Tiêu đề, `New user`, ô tìm kiếm, phân trang |
| `BK_USER_TC_121` | Đăng nhập | **Tìm** email, tên, số điện thoại của `E2E`, rồi đổi tab | Còn đúng 1 dòng; quay lại thì ô tìm trống |
| `BK_USER_TC_130` | Đăng nhập | **Lọc** `Email` + `Contains`, rồi `Equals` | Tự áp dụng, còn đúng 1 dòng |
| `BK_USER_TC_116` | Đăng nhập | **Xem chi tiết**: tìm `E2E`, ⋮, `Edit`, `Cancel` | Name, Phone, Email, địa chỉ khớp artifact; mật khẩu trống. Xem ghi chú quyền ở mục 6 |
| `BK_USER_TC_144` | Đăng nhập | ⋮ ở dòng có nhãn `You` | `Edit`, `Delete` bị khoá |
| `BK_USER_TC_134` | Đăng nhập | `New user`, bỏ trống Name, `Save` | `Name is required.`, hộp thoại còn mở |
| `BK_USER_TC_135` | Đăng nhập | Bỏ trống Email | `Email is required.` |
| `BK_USER_TC_136` | Đăng nhập | Bỏ trống Password | `Password is required.` |
| `BK_USER_TC_140` | Đăng nhập | Email sai định dạng | `Invalid email address` |

TC 134, 135, 136 và 140 kỳ vọng bị chặn ngay trên app. Nếu app cho tạo, ghi FAIL và dọn user qua API. Dùng email có tiền tố `BK02_PREFIX`.

Tài khoản đăng nhập app: tạo trước qua API với tiền tố `BK02_PREFIX`, **không** dùng tiền tố chứa `_e2e_` để `E2E` và tài khoản đăng nhập không lẫn nhau. Cách đơn giản là đăng nhập bằng chính `E2E` cho TC 108 và 144, và dùng tài khoản thứ hai khi cần xem `E2E` như người khác.

### Đợt 2: lỗi đã biết và phần chưa kiểm chứng

| TC | Nội dung | Cách xử lý |
|---|---|---|
| `BK_USER_TC_139` | Name dài hơn 191 ký tự | `@KnownBug`: khảo sát cũ app chỉ chặn từ 251 |
| `BK_USER_TC_141` | Lỗi cũ còn lại khi mở lại hộp thoại | `@KnownBug` (`REQ-BK-USER-124`). Không restart app giữa hai lần mở |
| `BK_USER_TC_152` | Sửa Name | `@KnownBug` (`REQ-BK-USER-129`): `Error in processing request` |
| `BK_USER_TC_155` | Khoá user (tắt `Active for login`) | `@KnownBug` (`REQ-BK-USER-129`) |
| `BK_USER_TC_159` | Thêm user | `@NeedsVerify`: **thêm user chưa từng được kiểm chứng** trên Android |
| `BK_USER_TC_157`, `158`, `160` | Mật khẩu lệch, email trùng, đăng nhập user mới | `@NeedsVerify` |

Với TC `@KnownBug`, giữ kỳ vọng đúng của TC gốc. Chỉ coi là "lỗi dự kiến" khi đúng triệu chứng đã biết; lỗi khác vẫn phải đỏ.

## 6. Rủi ro cần kiểm trước

- **Sửa và khoá user (`REQ-BK-USER-129`) đang lỗi** theo khảo sát 20-10-2026. Chưa kiểm lại.
- **Quyền sở hữu đã đổi trên server:** mỗi tài khoản chỉ tự sửa và tự xoá được chính mình, người khác nhận 403. Vì vậy TC 152, 155 và 153 theo dữ liệu gốc (sửa hoặc xoá `U-M3` bằng `TK-M`) sẽ không đạt dù app đã sửa lỗi. TC 145 (Edit, Delete dùng được ở dòng người khác) cũng cần chốt lại kỳ vọng.
- **Khoá user tạo tài khoản không dọn được:** tài khoản `Inactive` không đăng nhập được, mà chỉ chủ tài khoản được xoá. Không chạy TC 155 hay tạo user với `Active for login` tắt nếu chưa có cách dọn.
- **App có thể cũ hơn web:** tên tỉnh trên web nay là `Tỉnh Cao Bằng`, câu thông báo cũng đổi. Kiểm xem APK có đang gọi đúng server và đọc được địa chỉ của `E2E` không.
- **Công tắc `Active for login`:** thuộc tính `checked` luôn `false`. Assert qua nhãn `Active` / `Inactive` trên dòng.

## 7. Cấu trúc code đề xuất

```
mobile/
  wdio.conf.ts
  screens/   UserListScreen.ts · UserDialog.ts · LoginScreen.ts
  specs/     user-read.spec.ts · user-validation.spec.ts · user-known-bug.spec.ts
```

Đặt ID ở đầu tên test, ví dụ `[BK_USER_TC_121] Tìm kiếm theo từ khoá`.

Dọn dữ liệu trong `after` bằng `deleteTestUser()` trong `src/setup/cleanup.ts`, không xoá qua giao diện.
