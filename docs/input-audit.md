# Kiểm kê đầu vào BK02 — test case Book API

> Tài liệu của chặng kiểm kê, trước khi tái cấu trúc ngày 01-01-2027. Thư mục `docs/input/` nhắc bên dưới nay là `docs/testcases/_book-api/` và `docs/requirements/_book-api/`. Kết quả mới nhất ở [final-report.md](final-report.md).

Ngày kiểm kê: 31-12-2026. Số liệu đếm từ các dòng TC trong `docs/input/`, không lấy từ con số ghi ở file tổng hợp.

## 1. Kết luận

- **Cả ba nền tảng đều đạt chỉ tiêu số lượng**, kể cả khi chỉ tính TC ưu tiên High.
- ID giữ nguyên, không trùng, không sai tiền tố. Nội dung TC gốc không bị sửa.
- **19 TC cần đánh dấu lỗi đã biết:** 17 TC đã có tag `@KnownBug`, cộng `BK_AUTH_TC_062` và `BK_AUTH_TC_075`.
- **Hai TC 062 và 075 chưa có tag `@KnownBug` trong file gốc**, vẫn là `@PendingAMB`. `DEMO-AMB-2509` đã chốt đây là lỗi F-19, nhưng file TC chưa được cập nhật theo (mục 4).
- **API đã đổi so với TC gốc.** Khi chạy thật 50 TC API, F-16, F-17 và F-19 không còn tái hiện, chỉ F-03 còn lỗi. 8 TC có kỳ vọng đã lỗi thời (mục 6).
- **Web đã chạy 49/85 TC.** Trong 5 TC lỗi đã biết chỉ còn TC 131 lỗi. 9 TC có kỳ vọng đã lỗi thời và TC 134 chưa làm (mục 7).

## 2. Thực tế so với chỉ tiêu

| Nền tảng | Tiền tố và dải ID | Chỉ tiêu | Thực tế | Chênh | Critical | High | Medium | Low | Riêng High so với chỉ tiêu | Kết quả |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| API | `BK_AUTH_TC_` 059–108 | ≥ 25 | 50 | +25 | 6 | 37 | 7 | 0 | 37/25 | Đạt |
| Web | `BK_AUTH_TC_` 109–193 | ≥ 15 | 85 | +70 | 9 | 37 | 28 | 11 | 37/15 | Đạt |
| Android | `BK_USER_TC_` 108–160 | ≥ 8 | 53 | +45 | 4 | 23 | 24 | 2 | 23/8 | Đạt |
| **Tổng** | | **≥ 48** | **188** | **+140** | **19** | **97** | **59** | **13** | | **Đạt** |

Chỉ tiêu lấy từ yêu cầu của người dùng. Không tìm thấy đề bài BK02 trong tài liệu nguồn để đối chiếu thêm.

### Nếu loại TC lỗi đã biết

Bảng này tính theo tài liệu gốc, trong đó các TC lỗi đã biết được dự kiến FAIL. Hiện trạng thực tế của phần API ở mục 6, phần Web ở mục 7. Bảng cho thấy còn đủ TC High để đạt chỉ tiêu mà không cần đến chúng.

| Nền tảng | Tổng TC | Lỗi đã biết | Còn lại | High còn lại | Chỉ tiêu |
|---|---:|---:|---:|---:|---:|
| API | 50 | 9 | 41 | 28 | ≥ 25 |
| Web | 85 | 5 | 80 | 36 | ≥ 15 |
| Android | 53 | 5 | 48 | 20 | ≥ 8 |

### Theo file

| Nền tảng | File trong `docs/input/` | Số TC | Critical | High | Medium | Low |
|---|---|---:|---:|---:|---:|---:|
| API | [part_01_api_dang_ky_dang_nhap.md](testcases/_book-api/auth/api/parts/part_01_api_dang_ky_dang_nhap.md) | 25 | 3 | 18 | 4 | 0 |
| API | [part_02_api_phien_ho_so.md](testcases/_book-api/auth/api/parts/part_02_api_phien_ho_so.md) | 25 | 3 | 19 | 3 | 0 |
| Web | [part_01_web_dang_nhap.md](testcases/_book-api/auth/web/parts/part_01_web_dang_nhap.md) | 32 | 5 | 12 | 11 | 4 |
| Web | [part_02_web_dang_ky.md](testcases/_book-api/auth/web/parts/part_02_web_dang_ky.md) | 31 | 2 | 13 | 11 | 5 |
| Web | [part_03_web_ho_so.md](testcases/_book-api/auth/web/parts/part_03_web_ho_so.md) | 22 | 2 | 12 | 6 | 2 |
| Android | [part_01_mobile_danh_sach.md](testcases/_book-api/user/mobile/parts/part_01_mobile_danh_sach.md) | 31 | 0 | 9 | 20 | 2 |
| Android | [part_02_mobile_them_sua_xoa.md](testcases/_book-api/user/mobile/parts/part_02_mobile_them_sua_xoa.md) | 22 | 4 | 14 | 4 | 0 |

## 3. ID theo mức ưu tiên

Số in đậm là TC lỗi đã biết ở mức đó. Ghép với tiền tố ở mục 2 để có ID đầy đủ.

| Nền tảng | Mức | Số TC | ID | Lỗi đã biết |
|---|---|---:|---|---|
| API | Critical | 6 | 059, 069, 082, 086, 091, 106 | — |
| API | High | 37 | 061–068, 071, 073–078, 080–081, 083–085, 088–090, 092–100, 102–104, 107–108 | **062**, **075**, **080**, **090**, **098**, **099**, **102**, **103**, **104** |
| API | Medium | 7 | 060, 070, 072, 079, 087, 101, 105 | — |
| Web | Critical | 9 | 112, 115, 130, 134, 137, 144, 146, 174, 184 | — |
| Web | High | 37 | 109–110, 113–114, 116–117, 119, 122–123, 126, 129, 139, 141, 145, 148–151, 153–158, 171–172, 175, 178–182, 185–186, 188, 192–193 | **154** |
| Web | Medium | 28 | 111, 118, 120–121, 124, 127, 131–132, 135–136, 138, 142–143, 147, 152, 160–164, 168–169, 173, 176–177, 183, 187, 190 | **131**, **176**, **183**, **190** |
| Web | Low | 11 | 125, 128, 133, 140, 159, 165–167, 170, 189, 191 | — |
| Android | Critical | 4 | 117, 152–153, 159 | **152** |
| Android | High | 23 | 108–109, 114, 116, 121, 130, 134–141, 144–146, 150–151, 155, 157–158, 160 | **139**, **141**, **155** |
| Android | Medium | 24 | 110–113, 115, 118–119, 122–129, 131–132, 142–143, 147–149, 154, 156 | **142** |
| Android | Low | 2 | 120, 133 | — |

## 4. TC lỗi đã biết

Mục này ghi theo tài liệu gốc. Hiện trạng khi chạy thật: API ở mục 6, Web ở mục 7.

### Hai TC đặc biệt: F-19, `DEMO-AMB-2509`

| | `BK_AUTH_TC_062` | `BK_AUTH_TC_075` |
|---|---|---|
| Endpoint | `POST /api/register` thiếu `email` | `POST /api/login` thiếu `email` |
| Requirement | `REQ-BK-AUTH-05` | `REQ-BK-AUTH-17` |
| Ưu tiên | High | High |
| Kỳ vọng | 422, `fields.email` báo thiếu field | 422, `fields.email` báo thiếu field |
| Hiện trạng theo tài liệu gốc | 422 `Email already exists.` | 400 `Invalid password.` |
| Tag trong file gốc | `@API, @Regression, @PendingAMB` | `@API, @Regression, @PendingAMB` |
| Trạng thái trong kiểm kê này | **@KnownBug, F-19** | **@KnownBug, F-19** |

**F-19:** khi thiếu `email`, server tự dùng giá trị mặc định `user@example.com` thay vì báo thiếu field.

**Vì sao vẫn xếp là lỗi đã biết:** `AMB-BK-AUTH-03` được chốt ngày 25-09-2026 là "Lỗi cần báo", kèm yêu cầu bỏ trạng thái chờ và gắn `@KnownBug` F-19 cho hai TC này. Kỳ vọng của TC không đổi. Xem [impact_DEMO-AMB-2509.md](requirements/_book-api/auth/impact/impact_DEMO-AMB-2509.md) và [REQUIREMENTS_AUTH_SUMMARY.md](requirements/_book-api/auth/REQUIREMENTS_AUTH_SUMMARY.md).

**Lưu ý:**
- Nếu lọc tự động theo tag `@KnownBug`, hai TC này sẽ bị bỏ sót.
- Impact report ghi rõ `DEMO-AMB-2509` là quyết định giả lập cho dữ liệu dạy học, không phải trả lời thật của PO.
- File gốc yêu cầu chạy TC 075 đúng một lần mỗi lượt, vì mỗi lần là một lần đăng nhập sai vào tài khoản có thật. Khi tự động hoá cần tắt retry cho TC này.
- Khi F-19 xảy ra, TC 062 vẫn trả 422. Chỉ kiểm tra mã HTTP sẽ PASS nhầm, phải kiểm tra cả nội dung `fields.email`.

### Các TC đã có tag `@KnownBug` trong file gốc

| Nền tảng | TC ID | Requirement | Ưu tiên | Lỗi |
|---|---|---|---|---|
| API | `BK_AUTH_TC_080` | REQ-BK-AUTH-22 | High | F-03: cookie `accessToken` thiếu `HttpOnly`, `Secure`, `SameSite` |
| API | `BK_AUTH_TC_090` | REQ-BK-AUTH-33 | High | F-17: refresh token còn dùng được sau đăng xuất |
| API | `BK_AUTH_TC_098` | REQ-BK-AUTH-41 | High | F-16: `PATCH /api/profile` trả 422 khi body thiếu khoá |
| API | `BK_AUTH_TC_099` | REQ-BK-AUTH-42 | High | F-16: tên không đổi, theo TC 098 |
| API | `BK_AUTH_TC_102` | REQ-BK-AUTH-45 | High | F-16: đổi mật khẩu trả 422 |
| API | `BK_AUTH_TC_103` | REQ-BK-AUTH-46 | High | F-16: mật khẩu mới chưa có hiệu lực |
| API | `BK_AUTH_TC_104` | REQ-BK-AUTH-47 | High | F-16: mật khẩu cũ vẫn đăng nhập được |
| Web | `BK_AUTH_TC_131` | REQ-BK-AUTH-97 | Medium | `AMB-BK-AUTH-25`: mất query khi quay về sau đăng nhập |
| Web | `BK_AUTH_TC_154` | REQ-BK-AUTH-73 | High | `AMB-BK-AUTH-33`: web chỉ chặn Name từ 251 ký tự, server từ chối từ 192 |
| Web | `BK_AUTH_TC_176` | REQ-BK-AUTH-115 | Medium | `AMB-BK-AUTH-29`: mở thẳng My Profile bị đẩy về Sign in |
| Web | `BK_AUTH_TC_183` | REQ-BK-AUTH-114 | Medium | `AMB-BK-AUTH-28`: Save Profile không gửi lại sau lần bị từ chối |
| Web | `BK_AUTH_TC_190` | REQ-BK-AUTH-118 | Medium | `AMB-BK-AUTH-30`: Save cấu hình báo `Invalid data.` |
| Android | `BK_USER_TC_139` | REQ-BK-USER-30 | High | App chỉ chặn Name từ 251 ký tự, kỳ vọng từ 192 |
| Android | `BK_USER_TC_141` | REQ-BK-USER-124 | High | `AMB-BK-USER-19`: lỗi kiểm tra cũ còn lại khi mở lại hộp thoại |
| Android | `BK_USER_TC_142` | REQ-BK-USER-120 | Medium | `AMB-BK-12`: tab User không đưa về danh sách |
| Android | `BK_USER_TC_152` | REQ-BK-USER-129 | Critical | `AMB-BK-USER-21`: Update user báo `Error in processing request` |
| Android | `BK_USER_TC_155` | REQ-BK-USER-129 | High | Cùng lỗi với TC 152, khi tắt Active for login |

Tổng: API 7 · Web 5 · Android 5, cộng 2 TC F-19 là 19.

## 5. Nguồn và phạm vi chép

- `../input-skills` không tồn tại cạnh thư mục làm việc. Có một bản ở `~/projects/bk02-automation/input-skills`, nhưng bản đó chỉ checkout `docs/testcases/book-api`, trong khi repo đặt tên thư mục là `_book-api`, nên không có file TC nào.
- File được chép từ clone đầy đủ của cùng repo: `~/Downloads/AI Auto Study/claude-testing-skills/docs`. Hai clone cùng commit `8bdb140`, thư mục `docs` giống hệt nhau và không có sửa đổi chưa commit.
- 19 file đã chép đều khớp từng byte với nguồn.

| Nhóm | Vị trí trong `docs/input/` |
|---|---|
| TC API | `auth/api/parts/` |
| TC Web | `auth/web/` |
| TC Android | `user/mobile/` |
| Tổng hợp TC | `auth/`, `user/`, `book/`: mỗi thư mục một file `TEST_CASES_*_SUMMARY.md` |
| Requirements | `requirements/`: README, tổng hợp 3 module, chi tiết AUTH API, AUTH Web, USER Android và 2 impact report `DEMO-AMB-2509` |

- `BOOK` chỉ được chép file tổng hợp, không tính vào số liệu.
- Không chép ảnh evidence, báo cáo review, file bug hay TC `AUTH` Mobile. Vì vậy một số liên kết tương đối trong các file đã chép sẽ không mở được.
- TC Android chưa được chạy. TC API và một phần TC Web đã chạy, kết quả ở mục 6 và mục 7.

## 6. Kết quả chạy thật phần API (31-12-2026)

Chạy [tests/api/auth.spec.ts](../src/tests/api/auth/) trên `https://book.anhtester.com` với 3 worker: 66/66 test đạt. Trong đó 59 test phủ đủ 50 TC API gốc, 7 test kiểm quyền sở hữu giữa Account A và Account B (`BK02_OWN_01` đến `BK02_OWN_07`, không có TC gốc trong module AUTH).

Spec hiện hành khác bản 19-09-2026 mà TC gốc dựa vào.

### Lỗi đã biết của API

| Lỗi | TC | Hiện trạng | Quan sát |
|---|---|---|---|
| F-03 | 080 | **Còn lỗi** | Cookie `accessToken` chỉ có `Path=/`. Test được tính là lỗi dự kiến |
| F-16 | 098, 099, 102, 103, 104 | Không còn tái hiện | Cập nhật tên và đổi mật khẩu trả 200, có hiệu lực |
| F-17 | 090 | Không còn tái hiện | Sau đăng xuất, refresh token trả 404 `Invalid token.` |
| F-19 | 062, 075 | Không còn tái hiện | Thiếu `email` trả 422, `fields.email` báo thiếu field |

Vậy trong 9 TC API lỗi đã biết, hiện còn 1 TC lỗi. Các TC vẫn giữ tag `@KnownBug` trong code; nếu lỗi quay lại, báo cáo chạy sẽ ghi là lỗi dự kiến.

### TC có kỳ vọng gốc đã lỗi thời

| TC | Kỳ vọng gốc | Kỳ vọng trong test hiện nay |
|---|---|---|
| 073 | 400 `Invalid password.` | 401 `Invalid email or password.` |
| 074 | 404 `User not found.` | 401 `Invalid email or password.` |
| 081 | 400 `Invalid password.` hoặc 422 | 401 `Invalid email or password.` hoặc 422 |
| 088 | 401, body `{}` | 401 `Missing or invalid Authorization header` |
| 089 | 401, body `{}` | 401, body chỉ có `msg` |
| 095 | 401 `Unauthorized` | 401, body chỉ có `msg` |
| 097 | 401 `User no longer exists` | 401, body chỉ có `msg` |
| 104 | 400 `Invalid password.` | 401 `Invalid email or password.` |

- 073, 074, 081 và 104 theo mô tả của spec hiện hành: email sai và mật khẩu sai trả cùng một lỗi.
- 089, 095 và 097 không kiểm câu chữ của `msg`, vì spec không quy định.
- File TC gốc trong `docs/input/` chưa được sửa theo các thay đổi này.

### Thay đổi khác ảnh hưởng tới test

- Mỗi tài khoản chỉ tự sửa và tự xoá được chính mình, người khác nhận 403. Tài liệu gốc ghi ngược lại (`REQ-BK-USER-114`), nên cần rà lại TC `USER` trước khi tự động hoá.

## 7. Kết quả chạy thật phần Web (01-01-2027)

Chạy [tests/web/auth-ui.spec.ts](../src/tests/web/auth/) trên `https://book.anhtester.com` bằng Chromium với 3 worker: 52/52 test đạt, phủ 49 trên 85 TC Web. TC 131 được tính đạt vì là lỗi dự kiến.

| Nhóm | Đã tự động hoá |
|---|---|
| High | 37/37 |
| Critical | 8/9, thiếu TC 134 |
| Medium (lỗi đã biết) | 4: TC 131, 176, 183, 190 |

Các TC Medium và Low còn lại chưa làm.

**TC 134 chưa làm:** TC cần một tài khoản bị khoá. Theo spec hiện hành, chỉ chủ tài khoản được xoá tài khoản và tài khoản bị khoá không đăng nhập được, nên tài khoản tạo ra sẽ không dọn được.

### Lỗi đã biết của Web

| TC | Lỗi | Hiện trạng |
|---|---|---|
| 131 | `AMB-BK-AUTH-25`: mất query khi quay về sau đăng nhập | **Còn lỗi** |
| 154 | `AMB-BK-AUTH-33`: web chỉ chặn Name từ 251 ký tự | Không còn tái hiện |
| 176 | `AMB-BK-AUTH-29`: mở thẳng My Profile bị đẩy về Sign in | Không còn tái hiện |
| 183 | `AMB-BK-AUTH-28`: Save Profile không gửi lại sau lần bị từ chối | Không còn tái hiện |
| 190 | `AMB-BK-AUTH-30`: Save cấu hình báo `Invalid data.` | Không còn tái hiện |

### TC có kỳ vọng gốc đã lỗi thời

| TC | Kỳ vọng gốc | Kỳ vọng trong test hiện nay |
|---|---|---|
| 114 | Menu `Home`, `Profile`, `Settings` | Có thêm `My orders` |
| 122 | `Invalid password.` | `Invalid email or password.` |
| 123 | `User not found.` | `Invalid email or password.` |
| 139 | `Invalid password.` | `Invalid email or password.` |
| 145 | Division `Cao Bằng` | `Tỉnh Cao Bằng` |
| 148 | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` |
| 178 | Chỉ khoảng trắng: `Name is required.` | `Name must not be blank.` |
| 182 | `Invalid data.` | `Old password is incorrect.` |
| 185 | `Invalid password.` | `Invalid email or password.` |

File TC gốc trong `docs/input/` chưa được sửa theo các thay đổi này.

### Lỗi mới quan sát được

`GET /api/user?search=` thỉnh thoảng trả 400 `Invalid filter or query syntax` cho chuỗi tìm hợp lệ: 21 trên 154 request khi gửi 6 request song song, và 4 chuỗi được gửi lại đều thành công. Lỗi này không thuộc TC nào ở trên. Bước dọn dữ liệu hiện tự thử lại khi gặp. Lượt chạy toàn bộ suite sau đó cho thấy lỗi không chỉ ở `search`: trong khoảng 10 giây, nhiều API danh sách trả 400 và `GET /api/cart` trả 500 (xem [final-report.md](final-report.md)).
