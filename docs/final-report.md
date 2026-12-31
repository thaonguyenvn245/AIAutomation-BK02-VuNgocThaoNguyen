# Báo cáo tổng kết BK02

Lượt chạy: 01-01-2027 00:13 (giờ máy chạy), trên `https://book.anhtester.com`. Số liệu lấy từ `test-results/results.json` và `playwright-report/`. Lượt Playwright sau sẽ ghi đè hai nơi này.

```bash
PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/results.json npx playwright test --workers=3 --reporter=list,html,json
```

## 1. Kết quả

**Đạt cả 5 tiêu chí**, với các giới hạn ở mục 7. 119/119 test đạt trong 2.3 phút, không skip, không retry. Đây là lần chạy thứ hai: lần đầu có 2 test đỏ (mục 2).

| Tiêu chí | Yêu cầu | Thực tế | Kết quả |
|---|---|---|---|
| API | ≥ 25 TC, ưu tiên High | 50 TC, trong đó 37 High | Đạt |
| Worker của API | ≤ 3 | Cấu hình 3, đo được tối đa 3 test chạy cùng lúc | Đạt |
| Web | ≥ 15 TC, ưu tiên High | 49 TC, trong đó 37 High | Đạt |
| E2E liên nền tảng | ≥ 1 luồng | 1 luồng API → Web, xuất dữ liệu cho Android | Đạt (Android chưa chạy) |
| `@KnownBug` | ≥ 2 TC, có 062 và 075 | 14 TC ID, gồm `BK_AUTH_TC_062` và `BK_AUTH_TC_075` | Đạt |
| Dữ liệu rác | Không còn bản ghi mang `BK02_PREFIX` | 0 (mục 6) | Đạt |

| Project | Test | Đạt | Trong đó lỗi dự kiến | TC gốc | Critical | High | Medium | Test ngoài TC gốc |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `api` | 66 | 66 | 1 | 50 | 6 | 37 | 7 | 7 test quyền sở hữu A/B |
| `web` | 52 | 52 | 1 | 49 | 8 | 37 | 4 | — |
| `e2e` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 luồng `BK02_E2E_01` |

Số test nhiều hơn số TC vì một số TC được tách theo biến thể.

## 2. Lần chạy đầu: 2 test đỏ

Lần đầu 117/119 test đạt.

| TC | Triệu chứng | Nguyên nhân quan sát được |
|---|---|---|
| `BK_AUTH_TC_126` | Không thấy Dashboard sau khi đăng nhập | `POST /api/login` mất 5,8 giây, vượt mức chờ 5 giây |
| `BK_AUTH_TC_129` | Bước dọn dữ liệu sau test lỗi | `GET /api/user?search=` trả 400 liên tiếp 5 lần |

Trace của TC 126 cho thấy trong khoảng 10 giây đó server chậm và lỗi trên diện rộng: các API danh sách trả 400, `GET /api/cart` trả 500. Chưa rõ tải từ suite hay từ người dùng khác gây ra.

Đã sửa trước lần chạy thứ hai:
- Tăng mức chờ assert lên 15 giây và timeout mỗi test lên 60 giây.
- Bước tìm dữ liệu để dọn thử lại khi gặp 400 hoặc 500, có giãn cách.

Không kỳ vọng nào của TC bị đổi và không bật retry cho test. Lỗi phía server **chưa được sửa** nên có thể tái diễn.

## 3. TC `@KnownBug`

| TC | Lỗi | Kết quả lượt này |
|---|---|---|
| `BK_AUTH_TC_062` | F-19 (DEMO-AMB-2509, AMB-BK-AUTH-03) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_075` | F-19 (DEMO-AMB-2509, AMB-BK-AUTH-03) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_080` | F-03 (AMB-BK-AUTH-04) | **Còn lỗi** (lỗi dự kiến) |
| `BK_AUTH_TC_090` | F-17 (AMB-BK-AUTH-02) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_098` | F-16 (AMB-BK-AUTH-01) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_099` | F-16 (AMB-BK-AUTH-01) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_102` | F-16 (AMB-BK-AUTH-01) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_103` | F-16 (AMB-BK-AUTH-01) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_104` | F-16 (AMB-BK-AUTH-01) | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_131` | AMB-BK-AUTH-25: mất query khi quay về | **Còn lỗi** (lỗi dự kiến) |
| `BK_AUTH_TC_154` | AMB-BK-AUTH-33: web chỉ chặn Name từ 251 ký tự | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_176` | AMB-BK-AUTH-29: mở thẳng My Profile bị đẩy về Sign in | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_183` | AMB-BK-AUTH-28: Save Profile không gửi lại sau lần bị từ chối | Không còn tái hiện, đạt thật |
| `BK_AUTH_TC_190` | AMB-BK-AUTH-30: Save cấu hình báo Invalid data. | Không còn tái hiện, đạt thật |

### `BK_AUTH_TC_062` và `BK_AUTH_TC_075`

| | TC 062 | TC 075 |
|---|---|---|
| Request | `POST /api/register` thiếu `email` | `POST /api/login` thiếu `email` |
| Kỳ vọng giữ theo TC gốc | 422, `fields.email` báo thiếu field, không tạo tài khoản | 422, `fields.email` báo thiếu field |
| Lỗi F-19 (`DEMO-AMB-2509`) | Server tự dùng `user@example.com` | Server tự dùng `user@example.com` |
| Lượt này | Đạt, F-19 không còn tái hiện | Đạt, F-19 không còn tái hiện |

Cách xử lý: test gắn `@KnownBug`, có comment tham chiếu `DEMO-AMB-2509`, chỉ gọi `test.fail()` khi đúng triệu chứng F-19. Lỗi quay lại thì báo cáo ghi là lỗi dự kiến; hỏng kiểu khác thì test vẫn đỏ. File TC gốc vẫn ghi `@PendingAMB` vì không được sửa.

## 4. TC có kỳ vọng đã đổi

17 TC được kiểm theo hành vi hiện hành thay vì kỳ vọng gốc:
- **API:** 073, 074, 081, 088, 089, 095, 097, 104
- **Web:** 114, 122, 123, 139, 145, 148, 178, 182, 185

Bảng đối chiếu từng TC ở [input-audit.md](input-audit.md), mục 6 và 7. Khi đọc "đạt", cần hiểu các TC này không đạt theo kỳ vọng nguyên bản. Người phụ trách TC nên xác nhận các thay đổi.

## 5. Luồng E2E

`BK02_E2E_01`: đăng ký qua API → đăng nhập Web → cập nhật hồ sơ → tải lại và kiểm dữ liệu còn nguyên → đọc lại từ danh sách User công khai → ghi `test-results/e2e-user-created.json` → xoá user qua API trong `afterAll`.

Phần Android mới có [kế hoạch Appium](android-appium-plan.md), chưa chạy.

## 6. Kiểm dữ liệu rác

Kiểm lúc 01-01-2027 00:16 bằng request chỉ đọc, tách khỏi code dọn dẹp của suite. Bước dọn cuối lượt đã xoá 36 bản ghi trước đó.

| Loại | Chuỗi tìm | Server trả về | Mang tiền tố `BK02_HV_` |
|---|---|---:|---:|
| Người dùng | `BK02_HV_` | 0 | **0** |
| Người dùng | `bk02_hv_` | 0 | **0** |
| Người dùng | `BK02` | 1 | **0** |
| Sách | `BK02_HV_` | 0 | **0** |
| Sách | `bk02_hv_` | 0 | **0** |
| Sách | `BK02` | 0 | **0** |
| Khuyến mãi | `BK02_HV_` | 0 | **0** |
| Khuyến mãi | `bk02_hv_` | 0 | **0** |
| Khuyến mãi | `BK02` | 0 | **0** |
| Danh mục | `(toàn bộ 5375)` | 5375 | **0** |

- Tìm `BK02` ra 1 người dùng **không** mang tiền tố `BK02_HV_`. Tài khoản này tạo ngày 21-12-2026, trước các lượt chạy của dự án, nên không được đụng tới.
- Chưa kiểm: đơn hàng và tệp tải lên, vì suite không tạo. Giỏ hàng của tài khoản test không có cách kiểm sau khi tài khoản đã bị xoá.

## 7. Giới hạn

- Android chưa chạy TC nào.
- Web mới tự động hoá 49/85 TC. TC 134 (tài khoản bị khoá) chưa làm vì tài khoản tạo ra sẽ không xoá được.
- Test quyền sở hữu A/B dùng tài khoản tạm do test tạo. `USER_A_*` và `USER_B_*` trong `.env` chưa điền.
- Server là production dùng chung và có lúc chậm hoặc trả lỗi tạm thời, nên kết quả có thể khác giữa các lượt.
