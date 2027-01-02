---
description: Tạo bug report từ một test đỏ
argument-hint: "<TC ID>"
---
Tạo `docs/bugs/_book-api/<module>/<nền tảng>/BUG_<module>_<epoch>_<TC>.md` cho `$ARGUMENTS`:
- Tái hiện lại ít nhất một lần nữa trước khi viết. Evidence lấy từ lượt chạy thật, che token.
- Đủ các mục: Status theo Bug Life Cycle (bug mới là New), Severity (Critical/Major/Minor/Trivial), Priority (High/Medium/Low), Environment, TC/REQ, Steps to Reproduce, Expected Result, Actual Result, Evidence. Định nghĩa ở `docs/bugs/_book-api/README.md`.
- Đối chiếu danh mục bug của bộ kit trước. Trùng thì ghi `Bug gốc` và dùng Severity, Priority của bug đó.
- Thêm dòng vào `docs/bugs/_book-api/README.md` và một khoá trong `src/utils/knownBug.ts`.
