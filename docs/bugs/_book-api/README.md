# Danh mục bug BK02

Chỉ gồm bug do lượt chạy của dự án này xác nhận. Quy ước file: `<module>/<nền tảng>/BUG_<module>_<timestamp>_<TC>.md`.

## Bug chưa sửa (Status Open, New)

| Mã bug | Nền tảng | Tóm tắt | Severity | Priority | Status | TC / REQ |
|---|---|---|---|---|---|---|
| [BUG_user_1798740005_TC152](user/mobile/BUG_user_1798740005_TC152.md) | Android | Update user báo `Error in processing request`, không lưu | Critical | High (P1) | Open | `BK_USER_TC_152` · `REQ-BK-USER-129` |
| [BUG_auth_1798740001_TC080](auth/api/BUG_auth_1798740001_TC080.md) | API | F-03: cookie `accessToken` thiếu cờ bảo mật | Major | Medium (P2) | Open | `BK_AUTH_TC_080` · `REQ-BK-AUTH-22` |
| [BUG_user_1798740004_TC141](user/mobile/BUG_user_1798740004_TC141.md) | Android | Mở lại Add user vẫn hiện lỗi của lần trước | Minor | Medium (P2) | Open | `BK_USER_TC_141` · `REQ-BK-USER-124` |
| [BUG_auth_1798740002_TC131](auth/web/BUG_auth_1798740002_TC131.md) | Web | `AMB-BK-AUTH-25`: mất query của URL sau đăng nhập | Minor | Low (P3) | Open | `BK_AUTH_TC_131` · `REQ-BK-AUTH-97` |
| [BUG_auth_1798900098_TC188](auth/web/BUG_auth_1798900098_TC188.md) | Web | My Profile báo `Email is already in use.` thay vì `Email already exists.` | Trivial | Low (P3) | New | `BK_AUTH_TC_188` · `REQ-BK-AUTH-120` |

## Known Issue đã retest, Status Verified

Các TC này gắn `@KnownBug` trong bộ TC được cấp. Khi chạy lại ngày 01-01-2027, app trả đúng Expected nên test PASS.

| Lỗi | TC | Status | Ghi chú |
|---|---|---|---|
| F-19 | `BK_AUTH_TC_062`, `075` | Verified | [BUG_auth_1798740003_TC062](auth/api/BUG_auth_1798740003_TC062.md) |
| F-16 | `BK_AUTH_TC_098`, `099`, `102`, `103`, `104` | Verified | `PATCH /api/profile` nhận body một phần |
| F-17 | `BK_AUTH_TC_090` | Verified | Refresh token bị thu hồi sau đăng xuất |
| `AMB-BK-AUTH-28` | `BK_AUTH_TC_183` | Verified | Save Profile gửi lại được sau lần bị từ chối |
| `AMB-BK-AUTH-29` | `BK_AUTH_TC_176` | Verified | Mở thẳng và tải lại My Profile vẫn hiển thị |
| `AMB-BK-AUTH-30` | `BK_AUTH_TC_190` | Verified | Save cấu hình trả 200 |
| `AMB-BK-AUTH-33` | `BK_AUTH_TC_154` | Verified | Web chặn Name từ 192 ký tự |

Chưa chuyển sang Closed vì việc đóng bug do người phụ trách quyết định. Chỉ F-19 có bug report riêng trong repo.

## Thuật ngữ

**Status (Bug Life Cycle):** New → Assigned → Open → Fixed / Pending Retest → Retest → Verified → Closed. Retest mà còn lỗi thì Reopened.

| Status | Nghĩa |
|---|---|
| New | Mới báo, chưa ai xem xét |
| Assigned | Đã giao cho Dev |
| Open | Đã xác nhận là bug, chưa sửa xong |
| Fixed / Pending Retest | Dev báo đã sửa, chờ QC test lại |
| Retest | QC đang test lại |
| Verified | QC test lại và đạt |
| Closed | Đã đóng |
| Reopened | Bug quay lại hoặc chưa hết |
| Duplicate · Rejected / Not a Bug · Deferred · Cannot Fix · Need More Info | Trùng bug khác · Không phải bug · Hoãn sửa · Không sửa được · Cần thêm thông tin |

**Severity** là mức ảnh hưởng của bug. **Priority** là thứ tự cần sửa. Hai giá trị độc lập với nhau.

| Severity | Nghĩa |
|---|---|
| Critical | Chặn luồng chính, mất dữ liệu hoặc lộ bảo mật nghiêm trọng |
| Major | Chức năng chính sai nhưng còn cách khác |
| Minor | Chức năng phụ sai |
| Trivial | Lỗi hiển thị nhỏ |

| Priority | Nghĩa |
|---|---|
| High (P1) | Sửa ngay |
| Medium (P2) | Sửa ở sprint sau |
| Low (P3) | Sửa khi có thời gian |

**Test Result:** PASS · FAIL · BLOCKED · SKIPPED. Đây là kết quả của test case, không phải Status của bug. Test FAIL ghi kèm lý do:

| Test Result | Nghĩa |
|---|---|
| FAIL (Known Issue) | Fail vì bug đã có bug report, Status New hoặc Open |
| FAIL (Outdated TC) | Expected của TC gốc đã cũ so với app, có căn cứ. Không phải bug |
| FAIL (Unexpected) | Fail chưa rõ nguyên nhân, phải phân tích |

Severity và Priority của TC 080, 131, 141, 188 do AI đề xuất, cần người phụ trách xác nhận. TC 152 lấy theo bug có sẵn trong bộ kit.

## Quan sát chưa đủ căn cứ để mở bug

Khi server chậm (request kéo dài 3–6 giây), một số request hợp lệ bị trả 400 `Invalid data.` / `Invalid filter or query syntax` hoặc 500. Đã thấy ở `GET /api/user`, `GET /api/book`, `GET /api/cart`, `PATCH /api/profile`, `DELETE /api/user/{id}`. Không thuộc TC nào, và chưa biết tải đến từ đâu. Suite đã giảm tải thay vì retry test: xem [loi-da-gap-va-cach-sua.md](../../../memories/framework/loi-da-gap-va-cach-sua.md).
