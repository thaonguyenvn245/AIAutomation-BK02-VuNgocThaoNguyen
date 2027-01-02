# Allure Report

- Dùng gói `allure` (Allure 3, thuần Node). Không cần Java, không cài lên máy. Cấu hình ở `allurerc.mjs`.
- `npm run report` tạo lại report từ `reports/allure-results` rồi mở.
- `global-setup.ts` xoá kết quả cũ, nên report chỉ chứa lượt gần nhất.
- `detail: false`: nếu bật, step nội bộ `Fill "…"` in ra giá trị ô mật khẩu.
- Thứ tự tham số là `allure.issue(url, tên)`. Đảo lại thì link hỏng mà không báo lỗi.
- Chạy với `--reporter=list` sẽ tắt JSON và Allure Report, khi đó `npm run rtm` không có dữ liệu.
- Lỗi dự kiến hiện màu xanh trong Allure Report. Lọc tag `KnownBug` và xem link issue để biết.
