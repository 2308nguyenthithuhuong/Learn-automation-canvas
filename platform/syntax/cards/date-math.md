---
id: date-math
title: Date.now() / Math.floor / Math.max… — thời gian và phép toán hay dùng
cat: A
summary: Date.now() cho thời điểm hiện tại (mili-giây) để đo thời gian và đặt hạn chót; Math.floor/round/max/min/abs cho các phép toán thường gặp.
related: while-loop, string-number-boolean, set, set-timeout
---

## Là gì

**`Date.now()`** trả về **thời điểm hiện tại** dưới dạng một con số: số mili-giây đã trôi qua kể từ 01/01/1970 (UTC). Bản thân con số không có ý nghĩa, nhưng **hiệu** của hai con số cho biết bao nhiêu thời gian đã trôi qua. Tester dùng nó để:
- **đặt hạn chót**: `const deadline = Date.now() + 10_000` (10 giây nữa);
- **đo** một bước mất bao lâu;
- tạo giá trị **gần như duy nhất** (ví dụ ghép vào tên dữ liệu thử).

Đối tượng **`Math`** chứa các phép toán sẵn có:

| Hàm | Làm gì | Ví dụ |
|---|---|---|
| `Math.floor(x)` | làm tròn **xuống** | `Math.floor(4.9)` → `4` |
| `Math.ceil(x)` | làm tròn **lên** | `Math.ceil(4.1)` → `5` |
| `Math.round(x)` | làm tròn gần nhất | `Math.round(4.5)` → `5` |
| `Math.max(a, b, ...)` | lớn nhất | `Math.max(3, 9)` → `9` |
| `Math.min(a, b, ...)` | nhỏ nhất | |
| `Math.abs(x)` | giá trị tuyệt đối | `Math.abs(-3)` → `3` |
| `Math.random()` | số ngẫu nhiên từ 0 đến dưới 1 | |

`Math.floor` rất hay dùng để **gom** (ví dụ tọa độ pixel `y` thành số thứ tự hàng: `Math.floor(y / rowHeight)`).

## Cú pháp

```ts
const start = Date.now();
const elapsed = Date.now() - start;            // ms đã trôi qua
const deadline = Date.now() + timeoutMs;
while (Date.now() < deadline) { ... }

Math.floor(x); Math.max(...mảng);
new Date().toISOString();                      // '2026-03-15T08:30:00.000Z'
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Đo thời gian:

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const start = Date.now();
await sleep(150);
const elapsed = Date.now() - start;
console.log(`took ${elapsed} ms`);
console.log(elapsed >= 140 ? 'roughly as expected' : 'too fast?');
```

Làm tròn và gom tọa độ thành số hàng:

```ts try
console.log(Math.floor(4.9), Math.ceil(4.1), Math.round(4.5));   // 4 5 5

const headerHeight = 40;
const rowHeight = 25;
const clickYs = [52, 64, 70, 91, 140];
const rowIndexes = clickYs.map((y) => Math.floor((y - headerHeight) / rowHeight));
console.log(rowIndexes);                       // [ 0, 0, 1, 2, 4 ]
console.log(new Set(rowIndexes).size, 'distinct rows');

// tọa độ giữa hàng thứ `row` (đếm từ 0) để bấm vào
const row = 2;
console.log(headerHeight + row * rowHeight + Math.floor(rowHeight / 2));   // 102
```

Lớn nhất / nhỏ nhất trong mảng (trải mảng bằng `...`):

```ts try
const delays = [3, 0, 12, 7];
console.log(Math.max(...delays), Math.min(...delays));   // 12 0
console.log(Math.max(...[]));                            // -Infinity ← mảng rỗng
```

Ngày giờ dạng chữ:

```ts try
const now = new Date();
console.log(now.toISOString());                 // dạng chuẩn, giờ UTC
console.log(now.toISOString().slice(0, 10));    // chỉ ngày: YYYY-MM-DD
```

## Lỗi hay gặp

- **Viết `Date.now` không ngoặc**: đó là bản thân hàm, không phải con số. Phải `Date.now()`.
- **Nhầm giây với mili-giây**: `Date.now() + 10` là 10 **ms**. 10 giây là `10_000`.
- **`Math.round` khi cần `Math.floor`**: để tính "thuộc hàng nào", phải làm tròn **xuống**; `round` đẩy nửa dưới của hàng sau vào hàng trước.
- **`Math.max(mảng)`** không có `...` → `NaN`. Viết `Math.max(...mảng)`, và cẩn thận mảng rỗng (ra `-Infinity`).
- **Dùng `Math.random()` để đặt tên dữ liệu test cần tìm lại sau**: mỗi lần chạy lại (ví dụ worker khởi động lại) sẽ ra tên khác. Dùng một tiền tố ổn định trong suốt lần chạy.
- **So sánh ngày dạng chuỗi khác định dạng**: `'15.03.2026' < '02.04.2026'` sai theo nghĩa ngày. Chỉ so sánh chuỗi khi ở dạng `YYYY-MM-DD`.
