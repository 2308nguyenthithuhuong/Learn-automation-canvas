---
id: conv-triage-buckets
title: Phân loại lỗi (triage) — classify(message, status) xếp mỗi lỗi vào một nhóm
cat: C
summary: Trước khi sửa, xếp mỗi test đỏ vào một nhóm theo thứ tự cố định (môi trường, phiên, dữ liệu, app treo, hết ngân sách, assertion, không rõ); nhóm đầu tiên khớp thắng.
related: conv-failure-messages, conv-timeout-budget, pw-reporter, regexp, if-else, ts-union-literal, pw-reading-errors
---

## Là gì

Một đêm chạy hồi quy có thể cho ra hàng chục test đỏ. Mỗi loại lỗi có một người xử lý khác: lỗi môi trường cho đội hạ tầng, lỗi dữ liệu cho người lo seeding, bug thật cho đội phát triển. **Triage** (phân loại) là xếp mỗi lỗi vào một **nhóm** (bucket) trước khi sửa bất cứ thứ gì.

Các nhóm, xét **theo thứ tự** (nhóm đầu tiên khớp thắng):

| Nhóm | Nghĩa là | Dấu hiệu trong thông báo |
|---|---|---|
| `infra-unreachable` | không tới được môi trường | `ERR_CONNECTION_REFUSED`, `ECONNREFUSED`, `ENOTFOUND`, `net::ERR_` |
| `session-lost` | tới được, nhưng phiên đăng nhập mất | `401`, *session is not valid*, *expired bearer token* |
| `seeding` | bước tạo dữ liệu test hỏng | *produced nothing*, *0 message(s) written*, *Publish run* |
| `app-stall` | app lên, nhưng một màn hình kẹt | *never finished loading*, *never rendered*, *never settled* |
| `timeout-budget` | test bị cắt khi lần chờ bên trong còn ngân sách | status `timedOut`, *Test timeout of …ms exceeded* |
| `assertion` | chạy tới nơi, giá trị khác mong đợi | `expect(`, `Expected:` |
| `unknown` | không khớp nhóm nào | `TypeError`, lỗi lập trình trong spec |

Vì sao thứ tự quan trọng: "the grid never finished loading" được báo qua một `expect(...)`, nên nó cũng chứa `Expected:`; nhưng nguyên nhân là app treo → `app-stall` phải được xét **trước** `assertion`. Và tất cả chỉ chạy được khi spec viết [thông báo nêu nguyên nhân](#/syntax/conv-failure-messages).

## Cú pháp

```ts
type Bucket = 'infra-unreachable' | 'session-lost' | 'seeding' | 'app-stall' | 'timeout-budget' | 'assertion' | 'unknown';

function classify(message: string, status: string): Bucket {
  if (/<infra signs>/.test(message)) return 'infra-unreachable';
  // ... one `if` per bucket, IN ORDER ...
  return 'unknown';
}
```

Trong một reporter ([pw-reporter](#/syntax/pw-reporter)), `message` là `result.error?.message` (đã bỏ mã màu ANSI), `status` là `result.status`.

## Ví dụ — chạy thử bộ phân loại

```ts try
type Bucket = 'infra-unreachable' | 'session-lost' | 'seeding' | 'app-stall' | 'timeout-budget' | 'assertion' | 'unknown';
function classify(message: string, status: string): Bucket {
  if (/ERR_CONNECTION_REFUSED|ECONNREFUSED|ENOTFOUND|net::ERR_/.test(message)) return 'infra-unreachable';
  if (/\b401\b|session is not valid|expired bearer token/i.test(message)) return 'session-lost';
  if (/produced nothing|0 message\(s\) written|Publish run/i.test(message)) return 'seeding';
  if (/never finished loading|never rendered|never settled/i.test(message)) return 'app-stall';
  if (status === 'timedOut' || /Test timeout of \d+ms exceeded/.test(message)) return 'timeout-budget';
  if (/expect\(|Expected:/.test(message)) return 'assertion';
  return 'unknown';
}
const samples: [string, string][] = [
  ['page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4401/', 'failed'],
  ['no authenticated API call succeeded — the session is not valid', 'failed'],
  ['Publish run R12 reported success but produced nothing for sales-orders', 'failed'],
  ['the grid never finished loading\nExpected: 0\nReceived: 1', 'failed'],
  ['Test timeout of 30000ms exceeded.', 'timedOut'],
  ['SO-10004 should be In Transit\nExpected: "In Transit"\nReceived: "Order Confirmed"', 'failed'],
  ["TypeError: Cannot read properties of undefined (reading 'consoleErrors')", 'failed'],
];
for (const [m, s] of samples) console.log(classify(m, s).padEnd(18), '←', m.split('\n')[0]);
```

## Lỗi hay gặp

- **Xét `assertion` trước `app-stall`** → mọi màn hình treo bị coi là "giá trị sai", gửi nhầm người.
- **Phân loại theo toàn bộ stack** thay vì thông báo → tên file, đường dẫn trong stack khớp nhầm regex. Dùng `error.message`.
- **Quên bỏ mã màu ANSI** (`\u001b[31m`) → regex `Expected:` không khớp vì có mã màu chen giữa.
- **Regex `401` không có `\b`** → khớp cả "SO-14012". Dùng ranh giới từ.
- **Coi `unknown` là thất bại của bộ phân loại**: nó là thông tin hữu ích (thường là lỗi lập trình trong spec). Đọc chúng đầu tiên.
- **Dòng đầu là triệu chứng**: ảnh chụp và trace thường cho thấy nguyên nhân. Nhóm chỉ là điểm bắt đầu.
