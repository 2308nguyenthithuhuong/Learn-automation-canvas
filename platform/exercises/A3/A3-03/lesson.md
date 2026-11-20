# A3-03 — `some` và `every`

Nhiều câu hỏi trong test chỉ cần **có / không**: "đơn này có alert `LATE` không?", "mọi dòng có đúng plant `P100` không?". Hai lệnh trả thẳng một `boolean`:

- [A] `list.some(fn)` — `true` nếu **ít nhất một** phần tử thoả `fn`. Dừng ngay khi gặp phần tử đầu tiên thoả.
- [A] `list.every(fn)` — `true` nếu **mọi** phần tử thoả `fn`. Dừng ngay khi gặp phần tử đầu tiên không thoả.

```ts
const rows = [{ plant: 'P100' }, { plant: 'P100' }, { plant: 'P200' }];
rows.some((r) => r.plant === 'P200');    // true
rows.every((r) => r.plant === 'P100');   // false
```

Chúng **lồng** vào nhau rất tự nhiên. "Mọi code trong danh sách đều có alert tương ứng":

```ts
codes.every((code) => alerts.some((a) => a.code === code));
```

Đọc từ ngoài vào: *với mọi* `code`, *có một* alert mang code đó.

Với mảng rỗng: `[].some(...)` là `false`, `[].every(...)` là `true` (không có ai vi phạm).

## Đề bài

Trong `work.ts`:

1. `hasAll(alerts, codes)` — `true` khi **mỗi** code trong `codes` có ít nhất một alert. `codes` rỗng → `true`.
2. `hasAny(alerts, codes)` — `true` khi **ít nhất một** code trong `codes` có alert. `codes` rỗng → `false`.
3. `noHigh(alerts)` — `true` khi không alert nào có severity `'High'`.

## Kiểm tra ẩn

- Danh sách alert khác; code chỉ khớp một phần (`'PEND'` không khớp `'PEND-CONF'`).
- `codes` rỗng, `alerts` rỗng.
- Có `.some(` và `.every(`; không dùng vòng lặp, `.filter`, `.find`, `.length`.
