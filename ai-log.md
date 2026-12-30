# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Chạy `npm run server`, gửi thử 6 dữ liệu sai (`{bad`, `""`, `null`, `{}` vào đặt lịch và `{bad`, `null` vào hủy lịch), ghi bảng trước khi sửa. | Tái hiện được 4 lần sập máy chủ (`SyntaxError` và `TypeError`), 1 lần trả 200 sai cho `null` ở hủy lịch, lưu vào `evidence/01-reproduce-before-fix.txt`. | Đọc trực tiếp `evidence/01-reproduce-before-fix.txt` và đối chiếu dòng `SyntaxError`/`TypeError`. |
| 2 | Dán nguyên dòng lỗi (`SyntaxError: Expected property name or '}' in JSON at position 1`, `SyntaxError: Unexpected end of JSON input`, `TypeError: Cannot destructure property 'roomId' of 'body' as it is null.`), viết test trượt trước rồi dừng. | Thêm 6 test vào `tests/safety.api.test.js`, chạy `npm test` trượt đúng 6 test mới (`26 pass, 6 fail`), commit `5981175`. | Kiểm tra `evidence/02-tdd-red.txt` và `git show --stat 5981175` xác nhận chỉ sửa tệp test. |
| 3 | Sửa mọi đường cùng kiểu lỗi trong `server/index.js`, không sửa test; chạy lại `npm test` và gửi lại đúng 6 dữ liệu trong bảng. | Thêm helper `readJsonBody` (từ chối JSON hỏng, rỗng không hợp lệ, `null`, mảng) cho cả `/api/bookings`, `/cancel`, `/reschedule` và bọc `try/catch` toàn handler. `npm test` xanh `32/32`; gửi lại 6 dữ liệu đều trả `400` và máy chủ sống suốt quá trình. | Kiểm tra `evidence/03-tdd-green.txt`, `evidence/04-retest-after-fix.txt` và `git diff 5981175 -- tests/` (trống). |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không có chỗ lệch; toàn bộ 6 test mới đều đỏ trước khi sửa và xanh sau khi sửa mà không đụng vào tệp test.
- Phát hiện bằng cách nào: Kiểm tra `git diff 5981175 -- tests/` (trống), chạy `npm test` (`32/32 pass`) và chạy probe 6 request liên tiếp trên cùng 1 tiến trình `server/index.js`.
- Đã xử lý và kiểm lại ra sao: Đã lưu đầy đủ log vào `evidence/` và xác nhận `git status` sạch trước khi nộp.
