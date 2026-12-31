---
description: Tạo bug report từ một test đỏ
argument-hint: "<TC ID>"
---
Tạo `docs/bugs/_book-api/<module>/<nền tảng>/BUG_<module>_<epoch>_<TC>.md` cho `$ARGUMENTS`:
- Tái hiện lại ít nhất một lần nữa trước khi viết. Evidence lấy từ lượt chạy thật, che token.
- Đủ các mục: TC/REQ, bước tái hiện, kỳ vọng, thực tế, evidence.
- Thêm dòng vào `docs/bugs/_book-api/README.md` và một khoá trong `src/utils/knownBug.ts`.
