# Review code automation 01-01-2027

Phạm vi: toàn bộ `src/` (4 nhóm test: API, Web, Android, E2E). Người review: Claude Code, theo rubric 6 nhóm của `/review-automation-code`. Mỗi nhóm 0–2 điểm.

## Điểm

| Nhóm | Trước | Sau | Căn cứ |
|---|---:|---:|---|
| Sạch | 1 | 2 | Có 2 thành viên thừa trong Screen Object, đã xoá |
| POM và cấu trúc | 2 | 2 | Quét `src/tests`: không có locator. Quét `src/pages`, `src/screens`: không có assertion |
| Chờ | 2 | 2 | Không có `waitForTimeout`, `setTimeout`, `pause` |
| Dữ liệu | 2 | 2 | Tài khoản sinh mới cho từng test, tự xoá |
| Report | 2 | 2 | Mọi test có `testId`, severity, mô tả, ảnh cuối hoặc phản hồi cuối |
| Assertion và độc lập | 1 | 2 | Một assert yếu và một test sai luồng, xem bên dưới |

## Vấn đề và cách sửa

| # | Mức | Vấn đề | Sửa |
|---|---|---|---|
| 1 | 🔴 | `BK_USER_TC_160` luôn đỏ: chờ tab Dashboard sau khi đăng xuất, nhưng app về thẳng trang Sign in | Tách `LoginScreen.submit()` để đăng nhập từ trang Sign in |
| 2 | 🟡 | `BK_AUTH_TC_137` (Web) có thể đạt giả: chỉ kiểm nút `New user` không có, trong khi nút có thể chưa kịp hiện | Kiểm thêm avatar đã hiện và không mang chữ cái (vai trò khách) |
| 3 | 🟢 | `UserDialog.addTitle`, `UserListScreen.searchNoResult` không được dùng | Xoá |

## Chấp nhận, không sửa

| Vấn đề | Lý do |
|---|---|
| `ApiResult.body` kiểu `any` | Body được kiểm bằng schema zod trong `expectResponse()` trước khi đọc |
| XPath trong Screen Object | `UiSelector` không lọc được theo `hint`, nút ⋮ không có nhãn. XPath bám thuộc tính, không bám vị trí |
| Một CSS selector trong `RegisterPage.fieldOrder()` | Cần đọc thứ tự nhiều ô trong một lượt, dựa trên `data-testid` |

