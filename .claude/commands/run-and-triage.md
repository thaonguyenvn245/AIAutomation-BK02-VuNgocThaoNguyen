---
description: Chạy suite và phân loại test đỏ
---
1. `npm test`.
2. Với mỗi test đỏ, mở trace trong `reports/test-artifacts/` và xếp vào một loại: lỗi ứng dụng, lỗi test, ứng dụng đổi hành vi, server quá tải.
3. Lỗi ứng dụng: dùng `/create-bug`. Lỗi test: sửa nguyên nhân. Không sửa assert cho xanh, không bật retry.
4. Ghi bài học mới vào `memories/framework/loi-da-gap-va-cach-sua.md`.
