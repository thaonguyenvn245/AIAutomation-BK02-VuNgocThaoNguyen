# Chạy đa trình duyệt

Hiện chỉ chạy và kiểm trên **Chromium** (desktop 1920×1080). Firefox và WebKit chưa chạy lần nào.

Muốn thêm: khai project mới trong `playwright.config.ts` với `devices['Desktop Firefox']` hoặc `devices['Desktop Safari']`, cài bằng `npx playwright install firefox webkit`, và thêm bước cài vào CI.

Lưu ý: mỗi trình duyệt thêm vào nhân số lượt đăng nhập lên demo dùng chung, nên chạy lần lượt từng project và giảm `WORKERS`.
