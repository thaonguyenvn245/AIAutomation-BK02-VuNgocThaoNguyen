---
description: Tự động hoá một TC của bộ Book
argument-hint: "<TC ID>"
---
Tự động hoá TC `$ARGUMENTS`:
1. Đọc `memories/MEMORY.md`, rồi tìm dòng TC trong `docs/testcases/_book-api/`. Không có thì dừng và báo.
2. Kiểm hành vi thật trên API hoặc trang trước khi viết. Khác TC gốc thì ghi lại cả hai.
3. Viết test vào spec đúng module trong `src/tests/`, dùng `tc()`, `arrange/act/assert`, fixture `data`.
4. Chạy riêng TC đó, rồi chạy trọn suite, sau đó `npm run rtm`.
