---
id: while-loop
title: while / do...while — lặp khi điều kiện còn đúng, vòng lặp có hạn chót
cat: A
summary: while lặp lại khi điều kiện còn đúng (kiểm tra trước mỗi vòng); do...while chạy ít nhất một lần; luôn có hạn chót (deadline) khi chờ một điều kiện.
related: for-loop, break-continue, date-math, set-timeout, async-await
---

## Là gì

`for...of` dùng khi bạn **biết** danh sách cần duyệt. **`while`** dùng khi bạn **không biết** trước phải lặp bao nhiêu lần, chỉ biết **điều kiện dừng**: "đọc lại số hàng cho tới khi hai lần đọc bằng nhau", "thử lại cho tới khi API trả về trạng thái mới".

- **`while (điềuKiện) { ... }`**: kiểm tra điều kiện **trước** mỗi vòng. Sai ngay từ đầu thì không chạy lần nào.
- **`do { ... } while (điềuKiện);`**: chạy thân **ít nhất một lần**, rồi mới kiểm tra.

Quy tắc an toàn của tester: một vòng lặp **chờ** điều gì đó **luôn phải có hạn chót** (deadline). Nếu điều kiện không bao giờ đúng, vòng lặp phải dừng và `throw` một lỗi kèm những gì đã thấy, thay vì chạy mãi.

```ts
const deadline = Date.now() + timeoutMs;      // thời điểm phải dừng
while (Date.now() < deadline) { ... }
throw new Error('...');                        // hết giờ
```

`Date.now()` trả về thời gian hiện tại tính bằng mili-giây, xem [Date.now / Math](#/syntax/date-math).

## Cú pháp

```ts
while (điềuKiện) {
  // thân; phải có gì đó làm điều kiện thay đổi
}

do {
  // chạy ít nhất 1 lần
} while (điềuKiện);
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
let attempts = 0;
let status = 'Pending';
while (status === 'Pending') {
  attempts++;
  if (attempts === 3) status = 'Done';    // giả lập: lần thứ 3 thì xong
}
console.log(`finished after ${attempts} attempts`);
```

Mẫu "đọc tới khi hai lần đọc bằng nhau", có hạn chót. (`readCount` giả lập một bảng vẽ hàng dần dần: 0, 0, 3, 6, 8, 8…)

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const series = [0, 0, 3, 6, 8, 8, 8];
let reads = 0;
async function readCount(): Promise<number> {
  return series[Math.min(reads++, series.length - 1)];
}

async function stableCount(timeoutMs: number, quietMs: number): Promise<number> {
  const deadline = Date.now() + timeoutMs;
  const seen: number[] = [];
  let previous = await readCount();
  seen.push(previous);
  while (Date.now() < deadline) {
    await sleep(quietMs);
    const current = await readCount();
    seen.push(current);
    if (current === previous && current > 0) return current;   // ổn định VÀ khác 0
    previous = current;
  }
  throw new Error(`count never settled within ${timeoutMs} ms; readings: ${seen.join(', ')}`);
}

console.log(await stableCount(2000, 50));   // 8
```

`do...while`: luôn thử ít nhất một lần:

```ts try
let tries = 0;
let ok = false;
do {
  tries++;
  ok = tries >= 2;          // giả lập: lần 2 mới thành công
  console.log(`try #${tries}: ${ok ? 'ok' : 'not yet'}`);
} while (!ok && tries < 5);
```

## Lỗi hay gặp

- **Vòng lặp vô tận**: không có gì trong thân làm điều kiện thay đổi (quên `attempts++`, quên đọc lại giá trị). Trang/trình duyệt treo.
- **Không có hạn chót** khi chờ: luôn kết hợp với `Date.now() < deadline` hoặc giới hạn số lần thử, rồi `throw` sau vòng lặp.
- **Chờ bận (busy wait)**: vòng `while` không có `await sleep(...)` bên trong sẽ chạy hàng triệu lần mỗi giây và chặn mọi thứ khác, kể cả trang bạn đang chờ. Luôn nghỉ ngắn giữa các lần đọc.
- **Chấp nhận `0 === 0` là "ổn định"**: lúc bảng chưa vẽ, hai lần đọc đều ra `0`. Thêm điều kiện `> 0` (hoặc kiểm tra tín hiệu "không có dữ liệu" riêng).
- **Thông điệp lỗi hết giờ không có dữ liệu**: ghi lại các giá trị đã đọc được để người đọc báo cáo hiểu chuyện gì xảy ra.
