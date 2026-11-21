---
id: break-continue
title: break / continue — thoát vòng lặp hoặc bỏ qua một vòng
cat: A
summary: break dừng hẳn vòng lặp; continue bỏ qua phần còn lại của vòng hiện tại và chuyển sang phần tử kế tiếp.
related: for-of, for-loop, while-loop, array-find
---

## Là gì

Đôi khi không cần duyệt hết danh sách:

- **`break`** ("ngắt"): **dừng hẳn** vòng lặp ngay. Ví dụ: tìm thấy hàng cần tìm rồi thì thôi, không duyệt tiếp.
- **`continue`** ("tiếp tục"): **bỏ qua phần còn lại của vòng này**, nhảy sang phần tử tiếp theo. Ví dụ: bỏ qua các hàng trống, xử lý những hàng còn lại.

Cả hai dùng được trong `for...of`, `for` và `while`.

## Cú pháp

```ts
for (const x of list) {
  if (điềuKiệnBỏQua) continue;   // sang x kế tiếp
  if (điềuKiệnDừng) break;       // thoát hẳn vòng lặp
  // xử lý x
}
// sau break, code chạy tiếp từ đây
```

## Ví dụ — sửa và bấm ▶ Thử ngay

`break`: dừng khi tìm thấy:

```ts try
const rows = ['SO-1', 'SO-2', 'SO-3', 'SO-4'];
let found = '';
for (const id of rows) {
  console.log('checking', id);
  if (id === 'SO-2') {
    found = id;
    break;               // SO-3, SO-4 không được kiểm tra
  }
}
console.log('found:', found);
```

`continue`: bỏ qua dòng trống:

```ts try
const cells = ['P100', '', 'P200', '   ', 'P300'];
const plants: string[] = [];
for (const cell of cells) {
  if (cell.trim() === '') continue;   // bỏ qua, sang ô kế
  plants.push(cell);
}
console.log(plants);   // [ 'P100', 'P200', 'P300' ]
```

Kết hợp cả hai:

```ts try
const quantities = [3, -1, 4, 0, 9, 2];
let sum = 0;
for (const q of quantities) {
  if (q < 0) continue;      // bỏ số âm
  if (q === 0) break;       // gặp 0 thì dừng hẳn
  sum += q;
}
console.log(sum);   // 3 + 4 = 7
```

## Khi nào dùng / khi nào không

Nếu chỉ để **tìm** một phần tử, [`.find(...)`](#/syntax/array-find) ngắn hơn `for + break`. Nếu chỉ để **lọc**, [`.filter(...)`](#/syntax/array-filter) rõ hơn `for + continue`. `break`/`continue` hữu ích khi vòng lặp làm nhiều việc hoặc có `await` bên trong.

## Lỗi hay gặp

- **Dùng `return` thay vì `break`**: trong một hàm, `return` thoát **cả hàm**, không chỉ vòng lặp.
- **Dùng `break`/`continue` trong `.forEach(...)` hay `.map(...)`**: lỗi cú pháp, vì thân của chúng là một hàm, không phải vòng lặp. Dùng `for...of`.
- **`continue` trong `while` mà đặt trước dòng tăng bộ đếm**: bộ đếm không bao giờ tăng → vòng lặp vô tận.
- **Nhầm hai lệnh**: `break` = dừng hẳn; `continue` = bỏ qua một vòng.
