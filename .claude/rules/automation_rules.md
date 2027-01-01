# Quy tắc automation

- **Tầng**: `src/tests` chỉ có dữ liệu, bước và assertion. Locator và thao tác ở `src/pages`. Request ở `src/api`. Page không chứa assertion.
- **Bước**: mỗi test có `arrange()`, `act()`, `assert()` từ `src/utils/step.ts`, tên tiếng Việt mô tả nghiệp vụ.
- **Dữ liệu**: lấy từ fixture `data` (`newUser`, `createUser`, `login`). Bộ biến thể đặt trong `test-data/`. Không dùng chung tài khoản giữa các test.
- **Dọn**: fixture `data` tự xoá sau test. Tài khoản tạo ngoài fixture này sẽ không được dọn ngay, nên đừng làm vậy.
- **API**: dùng `expectResponse(result, status, schema)` để kiểm đủ status, schema và thời gian phản hồi.
- **Lệch TC gốc**: giữ assert đúng Expected gốc, dùng `deviation()` ngay trước assertion lệch và ghi vào `docs/reviews/`. Không sửa assert theo app.
- **Song song**: test phải chạy đúng với `fullyParallel` và 5 luồng. API tối đa 3 luồng.
