# C7-07 — Tổng hợp: reporter phân loại lỗi và `triage.md` tiếng Việt

Ở C7-05 bạn phân loại lỗi bằng mắt. Ở bài này, reporter làm việc đó **tự động** sau mỗi lần chạy, và để lại một báo cáo ngắn bằng tiếng Việt cho người đọc buổi sáng.

## Quy tắc phân loại (xét theo thứ tự, nhóm đầu tiên khớp sẽ thắng)

| # | Bucket | Khớp khi |
|---|---|---|
| 1 | `infra-unreachable` | thông điệp có `ERR_CONNECTION_REFUSED`, `ECONNREFUSED`, `ENOTFOUND` hoặc `net::ERR_` |
| 2 | `session-lost` | thông điệp có `401`, `session is not valid` hoặc `expired bearer token` |
| 3 | `seeding` | thông điệp có `produced nothing`, `0 message(s) written` hoặc `Publish run` |
| 4 | `app-stall` | thông điệp có `never finished loading`, `never rendered` hoặc `never settled` |
| 5 | `timeout-budget` | `result.status === 'timedOut'` (hoặc thông điệp `Test timeout of …ms exceeded`) |
| 6 | `assertion` | thông điệp có `expect(` hoặc `Expected:` |
| 7 | `unknown` | không khớp gì ở trên |

Thông điệp đọc từ `result.error?.message` (hoặc `result.errors[0]`). Nó có thể chứa mã màu ANSI — xoá bằng `.replace(/\u001b\[[0-9;]*m/g, '')` trước khi so khớp.

## Hai file kết quả (trong `process.env.RUN_OUTPUT`)

**`triage.json`** — cho máy đọc:

```json
{ "total": 9, "failures": [ { "title": "9701: …", "bucket": "infra-unreachable", "message": "<dòng đầu của lỗi>" } ] }
```

`total` là số test đã chạy; `failures` theo thứ tự các test kết thúc; test pass hoặc skip không nằm trong `failures`.

**`triage.md`** — cho người đọc, tiếng Việt, đúng mẫu sau (chỉ in các bucket **có** lỗi, theo thứ tự của bảng trên):

```markdown
# Phân loại lỗi

Tổng: 7 lỗi / 9 test

## infra-unreachable (1)
- 9701: opens the dashboard of a stopped environment — page.goto: net::ERR_CONNECTION_REFUSED at …

## session-lost (1)
- 9702: … — …
```

Mỗi dòng lỗi: `- <tên test> — <dòng đầu tiên của thông điệp lỗi>`.

## Đề bài

Nền tảng chạy một bộ test cố định: 2 test pass, 7 test **cố tình** fail — mỗi cái vì một lý do khác nhau. Starter đã thu thập lỗi, nhưng xếp tất cả vào `unknown` và chưa ghi `triage.md`.

1. Viết `classify(message, status)` theo bảng quy tắc.
2. Ghi `triage.json` và `triage.md` trong `onEnd`.
3. Không phân loại theo **tên** test — chỉ theo thông điệp và trạng thái.

## Kiểm tra ẩn

- `triage.json`: `total` = 9, đúng 7 lỗi, mỗi lỗi đúng bucket.
- `triage.md`: tiêu đề, dòng tổng, các mục theo đúng thứ tự, mỗi dòng lỗi đúng mẫu.
- Phải pass **2 lần liên tiếp**.
