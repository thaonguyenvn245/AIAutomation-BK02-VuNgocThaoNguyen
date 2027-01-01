# Danh mục bug BK02

Chỉ gồm bug do lượt chạy của dự án này xác nhận. Quy ước file: `<module>/<nền tảng>/BUG_<module>_<timestamp>_<TC>.md`.

## Đang mở

| Bug | TC | Tóm tắt | Severity |
|---|---|---|---|
| [BUG_auth_1798740001_TC080](auth/api/BUG_auth_1798740001_TC080.md) | `BK_AUTH_TC_080` | F-03: cookie `accessToken` thiếu cờ bảo mật | Major |
| [BUG_auth_1798740002_TC131](auth/web/BUG_auth_1798740002_TC131.md) | `BK_AUTH_TC_131` | `AMB-BK-AUTH-25`: mất query sau đăng nhập | Minor |
| [BUG_user_1798740004_TC141](user/mobile/BUG_user_1798740004_TC141.md) | `BK_USER_TC_141` | `REQ-BK-USER-124`: Add user còn lỗi của lần trước (Android) | Minor |
| [BUG_user_1798740005_TC152](user/mobile/BUG_user_1798740005_TC152.md) | `BK_USER_TC_152` | `REQ-BK-USER-129`: Update user báo `Error in processing request` (Android) | Major |

## Lỗi đã biết trong bộ TC, không còn tái hiện

| Lỗi | TC | Ghi chú |
|---|---|---|
| F-19 | `BK_AUTH_TC_062`, `075` | [BUG_auth_1798740003_TC062](auth/api/BUG_auth_1798740003_TC062.md) |
| F-16 | `BK_AUTH_TC_098`, `099`, `102`, `103`, `104` | `PATCH /api/profile` nhận body một phần |
| F-17 | `BK_AUTH_TC_090` | Refresh token bị thu hồi sau đăng xuất |
| `AMB-BK-AUTH-28` | `BK_AUTH_TC_183` | Save Profile gửi lại được sau lần bị từ chối |
| `AMB-BK-AUTH-29` | `BK_AUTH_TC_176` | Mở thẳng và tải lại My Profile vẫn hiển thị |
| `AMB-BK-AUTH-30` | `BK_AUTH_TC_190` | Save cấu hình trả 200 |
| `AMB-BK-AUTH-33` | `BK_AUTH_TC_154` | Web chặn Name từ 192 ký tự |

## Quan sát chưa đủ căn cứ để mở bug

Khi server chậm (request kéo dài 3–6 giây), một số request hợp lệ bị trả 400 `Invalid data.` / `Invalid filter or query syntax` hoặc 500. Đã thấy ở `GET /api/user`, `GET /api/book`, `GET /api/cart`, `PATCH /api/profile`, `DELETE /api/user/{id}`. Không thuộc TC nào, và chưa biết tải đến từ đâu. Suite đã giảm tải thay vì retry test: xem [loi-da-gap-va-cach-sua.md](../../../memories/framework/loi-da-gap-va-cach-sua.md).
