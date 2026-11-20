# A3-10 — Closure và hàm trả về hàm

Trong TypeScript, một hàm là một **giá trị** như mọi giá trị khác: gán vào biến được, truyền vào hàm khác được (bạn đã làm vậy với `filter`), và **trả về** từ một hàm được.

[A] **Hàm trả về hàm** — một "nhà máy" tạo ra hàm đã được cấu hình sẵn:

```ts
type Row = { plant: string };

function inPlant(plant: string): (row: Row) => boolean {
  return (row) => row.plant === plant;
}

const inP100 = inPlant('P100');       // inP100 là một hàm
inP100({ plant: 'P100' });            // true
rows.filter(inPlant('P200'));         // đọc gần như tiếng Anh
```

Kiểu `(row: Row) => boolean` đọc là "một hàm nhận một `Row` và trả về `boolean`".

[A] **Closure** — hàm bên trong vẫn nhìn thấy các biến của hàm bao ngoài (ở đây là `plant`), **kể cả sau khi** hàm bao ngoài đã chạy xong. Mỗi lần gọi `inPlant(...)` tạo ra một hàm mới với `plant` riêng của nó.

Closure cũng giữ được **trạng thái**:

```ts
function counter(): () => number {
  let n = 0;                 // mỗi counter() có n riêng
  return () => {
    n++;
    return n;
  };
}
const a = counter();
a(); a();                    // 1, 2
const b = counter();
b();                         // 1 — không dính gì tới a
```

Trong các bộ test doanh nghiệp thật, kiểu viết `expectAlerts(has('PEND-CONF', 'LATE'))` rất phổ biến: `has(...)` không kiểm tra ngay mà tạo ra một **điều kiện** để hàm khác dùng (chẳng hạn để thử lại nhiều lần đến khi đúng).

## Đề bài

Trong `work.ts`:

1. `has(...codes)` — trả về một hàm nhận `alerts` và trả `true` khi mỗi code đều có alert.
2. `atLeast(min)` — trả về một hàm nhận **một** alert và trả `true` khi severity của nó **bằng hoặc cao hơn** `min` (`Low` < `Medium` < `High`). Dùng được với `alerts.filter(atLeast('Medium'))`.
3. `makeOrderNumbers(run)` — trả về một hàm; mỗi lần gọi nó trả về mã đơn kế tiếp của lượt chạy: `RUN7Q1SOTST`, `RUN7Q2SOTST`, … Mỗi lượt chạy có bộ đếm **riêng**. Bản trong `work.ts` đang dùng chung một bộ đếm ở cấp module — hãy chuyển nó vào trong.

## Kiểm tra ẩn

- `has` với code khác, không có code nào; cùng một predicate dùng cho nhiều danh sách.
- `atLeast` với cả ba mức.
- Hai lượt chạy song song (`makeOrderNumbers('A')` và `makeOrderNumbers('B')`) đếm độc lập, bắt đầu từ 1.
- Không có biến `let` ở cấp module.
