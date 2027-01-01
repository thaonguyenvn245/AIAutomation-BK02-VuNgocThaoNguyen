# Khảo sát app Book bằng Appium MCP (01-01-2027)

**Thời điểm:** làm **sau** khi đã viết script Android. Lượt khảo sát đầu dùng script WebdriverIO. Lượt này dùng [Appium MCP](https://github.com/appium/appium-mcp) để kiểm lại locator trong `src/screens/`, không phải nguồn sinh ra chúng.

| Mục | Giá trị |
|---|---|
| Công cụ | `appium-mcp` 3.28.0, driver UiAutomator2 đi kèm |
| Thiết bị | Emulator `BK02_API_34`, Android 14, 1080×2400 |
| App | `com.anhtester.book`, context `NATIVE_APP` |
| Số lần gọi tool | `select_device` 1, `appium_session_management` 2, `appium_find_element` 89, `generate_locators` 5, `appium_gesture` 8, `appium_set_value` 3, `appium_mobile_keyboard` 3 |
| Tài khoản | Một tài khoản test `BK02_Nguyen01_…` tạo qua API, đã xoá sau khảo sát |

AI gọi các tool qua một MCP client chạy bằng Node. Cấu hình để tự dùng trong Claude Code:

```json
{ "mcpServers": { "appium": { "command": "npx", "args": ["-y", "appium-mcp@3.28.0"], "env": { "ANDROID_HOME": "<thư mục Android SDK>" } } } }
```

## Kết luận

- 26 locator kiểm đều tìm thấy, nên không phải sửa `src/screens/`. Nút `New user` không hiện với khách, khớp `BK_USER_TC_151`.
- Có hai context `NATIVE_APP` và `WEBVIEW_com.anhtester.book`. Test giữ `NATIVE_APP` theo yêu cầu đề.
- Ô Name, Phone, Email, Password có `resource-id` tự sinh (`_r_…_`), nên locator theo `hint` là lựa chọn đúng.
- `content-desc` có rất ít, không có ở ô nhập và nút chính, nên không dùng được accessibility id cho chúng.

## Locator đã kiểm

| Màn hình | Phần tử | Locator | Tìm thấy |
|---|---|---|---|
| Dashboard (khách) | thẻ đăng nhập | `new UiSelector().text("Book management sign in")` | Có |
| Dashboard (khách) | tab User | `new UiSelector().text("User")` | Có |
| Dashboard (khách) | tab Book | `new UiSelector().text("Book")` | Có |
| Dashboard (khách) | tab Dashboard | `new UiSelector().text("Dashboard")` | Có |
| User (khách) | tiêu đề | `new UiSelector().text("User Management")` | Có |
| User (khách) | ô tìm kiếm | `//android.widget.EditText[@hint="Search user (name, email, phone or address)"]` | Có |
| User (khách) | New user | `new UiSelector().text("New user")` | Không có, đúng với vai trò khách |
| Sign in | ô Email address | `//android.widget.EditText[@hint="Email address"]` | Có |
| Sign in | ô Password | `//android.widget.EditText[@hint="Password"]` | Có |
| Sign in | nút đăng nhập | `new UiSelector().text("Login account")` | Có |
| Dashboard (đăng nhập) | lời chào | `new UiSelector().text("Welcome <tên test>")` | Có |
| User (đăng nhập) | New user | `new UiSelector().text("New user")` | Có |
| User (đăng nhập) | Go to page 2 | `new UiSelector().text("Go to page 2")` | Có |
| User (đăng nhập) | Go to next page | `new UiSelector().text("Go to next page")` | Có |
| User (đăng nhập) | icon lọc (theo ô tìm kiếm) | `//android.widget.EditText[@hint="Search user (name, email, phone or address)"]/following::android.widget.Button[1]` | Có |
| User (đăng nhập) | dòng theo email | `//android.widget.TextView[@text="<email test>"]/ancestor::android.view.View[@clickable="true"][1]` | Có |
| User (đăng nhập) | nút ⋮ theo dòng | `//android.widget.TextView[@text="<email test>"]/ancestor::android.view.View[@clickable="true"][1]//android.widget.Button` | Có |
| Add user dialog | ô Name | `//android.widget.EditText[@hint="Name"]` | Có |
| Add user dialog | ô Phone | `//android.widget.EditText[@hint="Phone"]` | Có |
| Add user dialog | nút Save | `new UiSelector().text("Save")` | Có |
| Add user dialog | nút Cancel | `new UiSelector().text("Cancel")` | Có |
| Add user dialog | id address-division | `new UiSelector().resourceId("address-division")` | Có |
| Add user dialog | id address-ward | `new UiSelector().resourceId("address-ward")` | Có |
| Add user dialog | id address | `new UiSelector().resourceId("address")` | Có |
| Add user dialog | ô Email (sau khi cuộn) | `//android.widget.EditText[@hint="Email"]` | Có |
| Add user dialog | ô Password (sau khi cuộn) | `//android.widget.EditText[@hint="Password"]` | Có |
| Add user dialog | ô Password Confirmation (sau khi cuộn) | `//android.widget.EditText[@hint="Password Confirmation"]` | Có |

## Cây phần tử (`generate_locators`)

| Màn hình | Phần tử | Có `content-desc` | `resource-id` tự sinh |
|---|---:|---:|---:|
| Dashboard (khách) | 15 | 2 | 0 |
| User (khách) | 56 | 1 | 1 |
| Sign in | 15 | 3 | 2 |
| User (đăng nhập) | 32 | 1 | 1 |
| Add user dialog | 41 | 0 | 5 |

Không kiểm ở lượt này: hộp thoại Update user, hộp thoại xoá, vùng lọc, menu avatar.
