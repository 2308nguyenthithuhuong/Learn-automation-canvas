---
id: regexp-exec
title: /regex/.exec(text) — lấy ra phần khớp và các nhóm ( )
cat: A
summary: exec trả về một mảng gồm phần khớp đầy đủ và các nhóm bắt (m[1], m[2]…), hoặc null nếu không khớp.
related: regexp, regexp-patterns, null-undefined, destructuring, regexp-replace
---

## Là gì

[`regex.test(text)`](#/syntax/regexp) chỉ trả lời **có/không**. Nhưng thường bạn muốn **lấy ra** một mẩu dữ liệu từ chữ: số đơn hàng trong thông báo `"Order SO-10042 created"`, số thứ tự trong `"step-3 — open grid"`, ngày trong một dòng log.

**`regex.exec(text)`** trả về:
- **`null`** nếu không khớp;
- nếu khớp: một **mảng** `m` với
  - `m[0]`: toàn bộ phần chữ khớp với regex;
  - `m[1]`, `m[2]`, …: phần khớp với **nhóm bắt** thứ 1, 2… (mỗi cặp ngoặc `( )` trong regex, đếm theo dấu mở ngoặc từ trái sang);
  - `m.index`: vị trí bắt đầu khớp;
  - `m.groups`: các **nhóm có tên** `(?<tên>...)`.

`text.match(regex)` (không có cờ `g`) cho kết quả giống hệt `regex.exec(text)`.

Kết quả luôn là **chuỗi**: muốn số thì `Number(m[1])`.

## Cú pháp

```ts
const m = /mẫu (nhóm1) (nhóm2)/.exec(text);
if (!m) throw new Error(`no match in "${text}"`);   // luôn kiểm tra null
m[0]   // toàn bộ phần khớp
m[1]   // nhóm 1

const m2 = /(?<id>SO-\d+)/.exec(text);
m2?.groups?.id                                     // nhóm có tên

// tìm tất cả: matchAll với cờ g
for (const m of text.matchAll(/SO-(\d+)/g)) { m[1] }
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const message = 'Order SO-10042 created for plant P100';
const m = /SO-(\d+).*plant (P\d+)/.exec(message);

if (m) {
  console.log(m[0]);          // SO-10042 created for plant P100
  console.log(m[1]);          // 10042   (nhóm 1)
  console.log(m[2]);          // P100    (nhóm 2)
  console.log(Number(m[1]));  // 10042 dạng số
}
console.log(/SO-(\d+)/.exec('no order here'));   // null
```

Đọc số thứ tự bước từ tiêu đề kiểu `step-3 — ...`:

```ts try
function stepNumber(title: string): number {
  const m = /^step-(\d+) — /.exec(title);
  if (!m) throw new Error(`Not a step title: "${title}"`);
  return Number(m[1]);
}

console.log(stepNumber('step-3 — open grid'));    // 3
console.log(stepNumber('step-12 — verify'));      // 12
try {
  stepNumber('setup');
} catch (e) {
  console.log((e as Error).message);
}
```

Nhóm có tên và destructuring:

```ts try
const line = '2026-03-15 WARN slow response';
const m = /^(?<date>\d{4}-\d{2}-\d{2}) (?<level>\w+) (?<text>.*)$/.exec(line);
console.log(m?.groups);

const [, year, month] = /^(\d{4})-(\d{2})/.exec(line) ?? [];
console.log(year, month);   // 2026 03
```

Tìm **mọi** lần xuất hiện bằng `matchAll`:

```ts try
const cell = 'Linked: SO-1, SO-22, SO-333';
const ids = [...cell.matchAll(/SO-(\d+)/g)].map((m) => m[1]);
console.log(ids);   // [ '1', '22', '333' ]
```

## Lỗi hay gặp

- **Không kiểm tra `null`**: `/x(\d+)/.exec(text)[1]` → `TypeError: Cannot read properties of null` khi không khớp. Kiểm tra `if (!m)` rồi throw lỗi có kèm `text`.
- **Lấy `m[0]` khi cần nhóm**: `m[0]` là toàn bộ phần khớp (`'SO-10042'`), `m[1]` mới là nhóm (`'10042'`).
- **Quên đổi sang số**: `m[1] === 3` là `false` vì `m[1]` là chuỗi `'3'`.
- **Dùng `exec` với cờ `g` trong vòng lặp** mà không hiểu `lastIndex`: dễ lặp vô tận. Dùng `matchAll` cho gọn.
- **Đếm sai số thứ tự nhóm**: nhóm được đánh số theo **dấu `(` mở** từ trái sang, kể cả nhóm lồng. Dùng `(?:...)` cho nhóm chỉ để gom, hoặc dùng nhóm có tên.
