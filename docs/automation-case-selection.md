# Chọn TC để tự động hoá

Phạm vi gói đăng ký: **AUTH** trên API và Web, **USER** trên Android. Module BOOK và phần còn lại của USER nằm ngoài gói. Mã TC giữ nguyên theo bộ được cấp.

## Tiêu chí

Chọn khi TC thoả cả ba:
1. Critical hoặc High, hoặc là `@KnownBug` cần theo dõi hồi quy.
2. Kỳ vọng kiểm được bằng dữ liệu hoặc trạng thái phần tử, không cần mắt người.
3. Tự dựng và tự dọn được dữ liệu, không đụng tài khoản người khác.

Riêng API AUTH chọn cả TC Medium vì chi phí thấp.

## Đã chọn

| Nhóm | Số TC | TC |
|---|---:|---|
| API AUTH | 50 | `BK_AUTH_TC_059`–`108`, toàn bộ |
| Web AUTH | 49 | Toàn bộ 37 High, 8/9 Critical, và 4 TC `@KnownBug` Medium: `131`, `176`, `183`, `190` |
| Android USER | 17 | `BK_USER_TC_108`, `116`, `121`, `130`, `134`, `135`, `136`, `140`, `141`, `144`, `145`, `150`, `151`, `157`, `158`, `159`, `160` |
| API USER | 5 | `BK_USER_TC_076`, `081`, `098`, `101`, `102`: quyền sở hữu giữa hai tài khoản, bổ sung ngoài gói |

## Loại: bị chặn

| TC | Lý do |
|---|---|
| `BK_AUTH_TC_134`, `135` | Cần tài khoản bị khoá. Tài khoản khoá không đăng nhập được, mà server chỉ cho chủ tài khoản tự xoá, nên sẽ để lại rác vĩnh viễn trên demo |
| `BK_USER_TC_155` | Cùng lý do: test này khoá một tài khoản |
| `BK_USER_TC_152`, `153` | TC sửa và xoá tài khoản **của người khác**. Server nay trả 403 cho cả hai, nên kỳ vọng của TC không còn đạt được dù app có sửa lỗi hay không. Cần người phụ trách bộ TC chốt lại |
| `BK_USER_TC_139` | `@KnownBug` về giới hạn độ dài Name. Hành vi server đã đổi (chặn từ 192 ký tự), cần chốt lại triệu chứng lỗi trên app trước khi đánh dấu |

## Loại: cần quan sát bằng mắt hoặc điều khiển thiết bị

| TC | Lý do |
|---|---|
| `BK_AUTH_TC_125`, `177`, `189`, `191` | Thời gian tự đóng của thông báo, màu và theme giao diện |
| `BK_AUTH_TC_140` | Đi hết luồng bằng bàn phím, cần đánh giá thứ tự focus |
| `BK_AUTH_TC_136`, `168` | Bấm đúp liên tiếp. Bộ TC chấm Partial, kết quả phụ thuộc độ trễ mạng |
| `BK_USER_TC_109`, `118`, `125`, `149`, `154`, `156` | Bố cục khi vuốt, xoay, mở bàn phím |
| `BK_USER_TC_115` | Công tắc không báo trạng thái thật qua cây phần tử. Bộ TC chấm Partial |
| `BK_USER_TC_142`, `143`, `147`, `148` | Điều hướng hệ thống, tắt mạng, đưa app xuống nền. Làm được bằng Appium nhưng dễ ảnh hưởng thiết bị, để đợt sau |

## Loại: giá trị thấp hoặc đã được phủ

| TC | Lý do |
|---|---|
| `BK_AUTH_TC_111`, `142`, `143`, `132`, `133` | Điều hướng đơn giản, luồng đăng nhập và đăng ký đã đi qua |
| `BK_AUTH_TC_118`, `152` | Lỗi khi bỏ trống từng ô đã kiểm ở `116`, `117`, `148`–`151` |
| `BK_AUTH_TC_120`, `121`, `124`, `127`, `128`, `147`, `165`, `166`, `167`, `173`, `187` | Hành vi phụ của form, Medium hoặc Low, để đợt sau |
| `BK_AUTH_TC_138`, `159`, `169`, `170` | Chuỗi tấn công và Unicode đã kiểm ở API (`BK_AUTH_TC_068`, `093`) |
| `BK_AUTH_TC_160`–`164` | Ô địa chỉ: luồng chính đã kiểm ở `145`, `172` |
| `BK_USER_TC_110`, `111`, `112`, `113`, `119`, `120`, `122`, `123`, `124`, `126`, `127`, `128`, `129`, `131`, `132`, `133` | Medium hoặc Low, để đợt sau. Riêng thứ tự sắp xếp còn phụ thuộc dữ liệu người khác đang tạo trên demo |

## Critical, High trong gói chưa làm, nên làm tiếp

| TC | Ghi chú |
|---|---|
| `BK_USER_TC_117` | Critical. Mở hộp xác nhận xoá rồi Cancel |
| `BK_USER_TC_114`, `137`, `138`, `146` | Cùng khuôn với các TC đã có |
