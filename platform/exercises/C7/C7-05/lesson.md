# C7-05 — Phân loại lỗi (triage): 8 thông điệp thật

Một đêm chạy hồi quy (regression) có thể cho ra hàng chục test đỏ. Trước khi sửa bất cứ thứ gì, người kiểm thử **phân loại** (triage) từng lỗi: lỗi do **môi trường**, do **dữ liệu test**, do **spec**, hay là **bug thật của app**? Mỗi nhóm có một người xử lý khác nhau.

Các bộ test doanh nghiệp thật thường dùng những nhóm (bucket) như sau, xét **theo thứ tự** — lỗi thuộc nhóm đầu tiên khớp:

| Nhóm | Nghĩa là | Dấu hiệu thường gặp |
|---|---|---|
| `infra-unreachable` | Không tới được môi trường | `ERR_CONNECTION_REFUSED`, `ECONNREFUSED`, `ENOTFOUND`, `net::ERR_…` |
| `session-lost` | Tới được, nhưng phiên đăng nhập mất | `401`, *session is not valid*, *expired bearer token*, bị đưa về form đăng nhập |
| `seeding` | Bước tạo dữ liệu test hỏng | *publish*, *produced nothing*, *0 message(s) written* |
| `app-stall` | App lên nhưng một màn hình kẹt | *never finished loading*, *never rendered*, *never settled*, skeleton còn mãi |
| `timeout-budget` | Test bị cắt ngang khi lần chờ bên trong còn ngân sách | `Test timeout of …ms exceeded` |
| `assertion` | Chạy tới nơi, giá trị khác mong đợi | `expect(received).toBe(expected)`, `Expected: … Received: …` |
| `unknown` | Không khớp nhóm nào | `TypeError`, lỗi lập trình trong spec… |

Vài điều quan trọng:

- **Thứ tự** có ý nghĩa: lỗi "grid never finished loading" được báo qua một `expect(...)`, nhưng nguyên nhân là app treo → `app-stall`, không phải `assertion`.
- Thông điệp tốt (C1, C7-06) **nêu nguyên nhân** — chính nó làm cho việc phân loại tự động khả thi.
- Dòng đầu của lỗi là **triệu chứng**; ảnh chụp và trace thường cho thấy **nguyên nhân**.

## Đề bài

Trả lời 8 câu hỏi: mỗi câu là một thông điệp lỗi thật (đã làm sạch), chọn nhóm của nó. Bài tiếp theo (C7-07) sẽ biến chính các quy tắc này thành code trong reporter.

## Kiểm tra ẩn

- 8 câu trắc nghiệm được chấm điểm.
