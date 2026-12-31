# Bàn giao và báo cáo

Trước khi bàn giao:
1. `npm run typecheck`
2. `npm run test:all` hai lần liên tiếp đều xanh (bật emulator trước)
3. `npm run rtm`
4. `npm run cleanup -- --check` báo 0
5. Cập nhật `docs/final-report.md` bằng số của lượt chạy thật
6. Push, chờ CI xanh, tải thử artifact `reports`

Chuỗi truy vết: `docs/requirements` → `docs/testcases` (cột Automation Script) → `src/tests` → `reports/results.json` → `docs/traceability`. `npm run rtm` báo lỗi nếu có REQ không tìm thấy.
