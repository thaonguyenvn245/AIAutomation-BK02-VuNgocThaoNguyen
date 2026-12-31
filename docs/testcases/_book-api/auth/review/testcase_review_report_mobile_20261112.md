# Báo Cáo Review Test Cases — AUTH · Mobile (Android) · Mode FIX phạm vi hẹp

## Tổng quan
- **Nguồn:** `docs/testcases/_book-api/*/mobile/parts/*.md` (7 file — `auth` · `book` · `user`)
- **Phạm vi (user chỉ định 12-11-2026):** chỉ sửa chỗ Test Steps / Expected còn ghi **package app** `book.anhtester.com` (bản debug lúc khảo sát). App đang test là bản **release** package `com.anhtester.book`, tên hiển thị `Book Anhtester` — phát hiện ở [run_1794431007](../../../../executions/_book-api/auth/mobile/run_1794431007/execution_report.md). Giữ nguyên TC ID, không đổi gì khác
- **Không làm trong lượt này:** chấm rubric 6 tiêu chí, đối soát 4 vòng, đối soát 15 loại field, coverage gap — lượt chấm đầy đủ gần nhất: [testcase_review_report_mobile_20260924.md](testcase_review_report_mobile_20260924.md)
- **Số TC sửa:** 3 (`BK_AUTH_TC_021` · `BK_AUTH_TC_024` · `BK_AUTH_TC_210`) — đều module `AUTH`
- **Mốc git trước khi sửa:** `5c1b719`
- **Loại trừ theo requirements:** Không áp dụng (lượt này không đối soát coverage)

## Rà soát — mọi chỗ `book.anhtester.com` trong Test Steps / Expected

| File · dòng | TC | Chuỗi gặp | Là gì | Xử lý |
|---|---|---|---|---|
| `auth/mobile/parts/part_01_mobile_dang_nhap.md` · 55 | `BK_AUTH_TC_021` | Bước 4: `Cài đặt → Ứng dụng → book.anhtester.com → Buộc dừng` | Package — nhưng màn Cài đặt máy liệt kê app theo **tên hiển thị**, không theo package. Bản nào cũng sai | ✅ Sửa → `Book Anhtester` |
| `auth/mobile/parts/part_01_mobile_dang_nhap.md` · 65 | `BK_AUTH_TC_024` | Bước 1: cùng đường dẫn Cài đặt như trên | Như trên | ✅ Sửa → `Book Anhtester` |
| `auth/mobile/parts/part_03_mobile_ho_so.md` · 69 | `BK_AUTH_TC_210` | 🔧 Ghi chú kỹ thuật: `adb shell pidof book.anhtester.com` · `mResumedActivity` không thuộc `book.anhtester.com` | Package — lệnh `adb` chạy trên bản release sẽ trả rỗng, kiểm sai | ✅ Sửa → `com.anhtester.book` (ghi chú kèm package bản debug) |
| `auth/mobile/parts/part_01_mobile_dang_nhap.md` · 66 | `BK_AUTH_TC_025` | `ping` tới `book.anhtester.com` | **Tên miền backend** — đúng | Giữ nguyên |
| `auth/mobile/parts/part_02_mobile_dang_ky.md` · 11 | — (ghi chú đầu file) | server duy nhất `book.anhtester.com` | Tên miền backend — đúng | Giữ nguyên |
| `book/mobile/parts/part_01_mobile_danh_sach.md` · 77 | (TC mất mạng) | `ping` tới `book.anhtester.com` | Tên miền backend — đúng | Giữ nguyên |
| `user/mobile/parts/part_01_mobile_danh_sach.md` · 77 | (TC mất mạng) | `ping` tới `book.anhtester.com` | Tên miền backend — đúng | Giữ nguyên |

> Dòng `Nền tảng` (dòng 7) của 7 file đã cập nhật package bản release từ trước (Nhật ký index 12-11-2026) — không thuộc lượt này.

## Chi tiết từng TC đã sửa

| TC ID | Trước | Sau |
|---|---|---|
| BK_AUTH_TC_021 | `4. Buộc dừng app (Cài đặt → Ứng dụng → `book.anhtester.com` → **Buộc dừng**)…` | `4. Buộc dừng app (Cài đặt → Ứng dụng → `Book Anhtester` → **Buộc dừng**)…` |
| BK_AUTH_TC_024 | `1. … **hoặc** Cài đặt → Ứng dụng → `book.anhtester.com` → **Buộc dừng**` | `1. … **hoặc** Cài đặt → Ứng dụng → `Book Anhtester` → **Buộc dừng**` |
| BK_AUTH_TC_210 | `adb shell pidof book.anhtester.com` · `mResumedActivity` không thuộc `book.anhtester.com` | `adb shell pidof com.anhtester.book` · `mResumedActivity` không thuộc `com.anhtester.book`; bản debug: `book.anhtester.com` |

Không đổi: TC ID, Test Scenario, Pre-Condition, Expected Result, Priority, Tags, cột Automation.

## Kết luận & Khuyến nghị
- Sau lượt sửa, Test Steps mobile của `_book-api` không còn chỗ nào dùng package bản debug cho bản release
- Ghi chú `🔧` của `BK_AUTH_TC_210` vẫn phụ thuộc package — đổi bản build (debug ↔ release) thì đổi package theo dòng `Nền tảng` của file
- Đề xuất gỡ phụ thuộc lâu dài: Test Steps gọi app bằng **tên hiển thị** (`Book Anhtester`), lệnh `adb` dùng biến `<package>` lấy từ dòng `Nền tảng` thay vì ghi cứng
