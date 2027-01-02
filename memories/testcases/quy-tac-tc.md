# Quy tắc TC

- Nội dung TC gốc giữ nguyên. Chỉ cột cuối `Automation Script` được thêm, do `npm run rtm` ghi.
- TC có nhiều biến thể thì tách thành nhiều test cùng ID, tiêu đề nêu rõ biến thể.
- `BK_AUTH_TC_062`, `075`: file gốc ghi `@PendingAMB`, nhưng `DEMO-AMB-2509` chốt là lỗi F-19 nên code thêm tag `@KnownBug` (trong `tcCatalog.ts`).
- `BK_AUTH_TC_075` chỉ gửi đúng một request mỗi lượt: khi còn lỗi, đó là một lần đăng nhập sai vào tài khoản của người khác.
- `BK_USER_TC_098` mới tự động hoá biến thể `b` (trùng email người khác).
- Đã từng sai: đổi assert của 20 TC theo hành vi mới của app. Đã trả về Expected gốc ngày 01-01-2027; lệch thì dùng `deviation()`, không tính vào pass rate.
- Thuật ngữ kết quả: PASS · FAIL (Known Issue) · FAIL (Outdated TC) · FAIL (Unexpected) · BLOCKED · SKIPPED. Không gọi TC lệch Expected là "đạt" dù Playwright hiện passed. Severity, Priority, trạng thái bug: [danh mục bug](../../docs/bugs/_book-api/README.md).
- TC lệch Expected: so với requirement và Swagger (`/swagger/json`) trước khi kết luận. Swagger hoặc dữ liệu mới xác nhận thì `deviation()` (Outdated TC); trái requirement thì mở bug và dùng `knownBug()`. Đã kết luận đủ 21 TC ngày 02-01-2027: 20 Outdated, 1 bug (`TC_188`).
