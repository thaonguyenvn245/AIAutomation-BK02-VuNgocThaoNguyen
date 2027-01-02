# Quy tắc report

- Mọi output nằm trong `reports/`, không commit. Ngoại lệ: ảnh Android chọn đưa vào `docs/evidence/android/` vì CI không chạy Android. Phải xem từng ảnh trước khi commit.
- Metadata Allure Report (mô tả, severity, `testId`, REQ) do `base.fixture.ts` lấy từ TC gốc. Không khai lại trong test.
- Mỗi test Web/E2E có một ảnh cuối: `trang_thai_cuoi_cua_test` hoặc `trang_thai_khi_that_bai`. Test API có `phan_hoi_cuoi_cung`.
- Report trên CI là công khai: body đưa vào report phải qua `describeBody()` để che token.
- Không dùng `console.log`. Log ghi bằng `logger` ra `reports/logs/test-run.log`.
