# Thứ tự chọn locator

1. `getByRole` kèm `name` (`exact: true` với ô nhập, vì `Password` trùng một phần với `Password Confirmation`)
2. `getByLabel`
3. `getByTestId`: app có `data-testid` ổn định, dùng cho thông báo lỗi dưới ô (`login-email-error`) và nút avatar
4. `getByText` cho nội dung tĩnh
5. CSS theo `data-testid`, chỉ khi cần đọc nhiều phần tử một lượt
6. XPath: không dùng

Không dùng class `css-…` hay `Mui…`, `nth-child`, id tự sinh. Phải kiểm locator trên trang thật trước khi đưa vào Page Object.
