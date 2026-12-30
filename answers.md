# Báo cáo tái hiện lỗi sập máy chủ và kiểm chứng sau sửa — Ex02

## 1. Bảng tái hiện lỗi TRƯỚC khi sửa (`evidence/01-reproduce-before-fix.txt`)

| STT | Đường gọi | Dữ liệu gửi | Máy chủ trả | Còn chạy? |
|---|---|---|---|---|
| 1 | Đặt lịch (`POST /api/bookings`) | `{bad` | Không trả lời (`UND_ERR_SOCKET`) | Không (`exitCode=1`) |
| 2 | Đặt lịch (`POST /api/bookings`) | `""` (để trống) | Không trả lời (`UND_ERR_SOCKET`) | Không (`exitCode=1`) |
| 3 | Đặt lịch (`POST /api/bookings`) | `null` | Không trả lời (`UND_ERR_SOCKET`) | Không (`exitCode=1`) |
| 4 | Đặt lịch (`POST /api/bookings`) | `{}` (thiếu trường) | `400 {"error":"Thông tin chưa hợp lệ"}` | Có |
| 5 | Hủy lịch (`PATCH /api/bookings/1/cancel`) | `{bad` | Không trả lời (`UND_ERR_SOCKET`) | Không (`exitCode=1`) |
| 6 | Hủy lịch (`PATCH /api/bookings/1/cancel`) | `null` | `200 {"ok":true,"id":1,"status":"cancelled","cancelledIds":[1]}` | Có (nhưng xử lý sai vì `null` không bị chặn 400) |

### Dòng lỗi gốc trên cửa sổ máy chủ
- Case 1 & 5 (`{bad`): `SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)`
- Case 2 (`""`): `SyntaxError: Unexpected end of JSON input`
- Case 3 (`null`): `TypeError: Cannot destructure property 'roomId' of 'body' as it is null.`

## 2. Bảng kiểm tra lại SAU khi sửa (`evidence/04-retest-after-fix.txt`, cùng 1 tiến trình máy chủ)

| STT | Đường gọi | Dữ liệu gửi | Máy chủ trả | Còn chạy? |
|---|---|---|---|---|
| 1 | Đặt lịch (`POST /api/bookings`) | `{bad` | `400 {"error":"Dữ liệu không hợp lệ"}` | Có (`200 {"ok":true}`) |
| 2 | Đặt lịch (`POST /api/bookings`) | `""` (để trống) | `400 {"error":"Dữ liệu không hợp lệ"}` | Có (`200 {"ok":true}`) |
| 3 | Đặt lịch (`POST /api/bookings`) | `null` | `400 {"error":"Dữ liệu không hợp lệ"}` | Có (`200 {"ok":true}`) |
| 4 | Đặt lịch (`POST /api/bookings`) | `{}` (thiếu trường) | `400 {"error":"Thông tin chưa hợp lệ"}` | Có (`200 {"ok":true}`) |
| 5 | Hủy lịch (`PATCH /api/bookings/1/cancel`) | `{bad` | `400 {"error":"Dữ liệu không hợp lệ"}` | Có (`200 {"ok":true}`) |
| 6 | Hủy lịch (`PATCH /api/bookings/1/cancel`) | `null` | `400 {"error":"Dữ liệu không hợp lệ"}` | Có (`200 {"ok":true}`) |
