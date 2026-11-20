# A2-05 — Vòng lặp `for…of`, `break` và `continue`

**Vòng lặp** (loop) chạy cùng một đoạn code cho từng phần tử của mảng.

[A] `for (const x of list) { ... }` — lần lượt gán từng phần tử của `list` vào `x`, từ đầu đến cuối. Không cần chỉ số.

```ts
const stages = ['Created', 'In Transit', 'On Stock'];
for (const stage of stages) {
  console.log(stage);   // Created, rồi In Transit, rồi On Stock
}
```

Hai lệnh điều khiển vòng lặp:

- [A] `break` — **dừng hẳn** vòng lặp, nhảy ra sau nó. Dùng khi đã tìm thấy thứ cần tìm, không cần xem tiếp.
- [A] `continue` — **bỏ qua phần còn lại của lượt này**, sang luôn phần tử kế tiếp.

```ts
let firstLate: string | undefined;          // chưa tìm thấy thì là undefined
for (const order of orders) {
  if (order.stage === 'Delivered') continue;   // không quan tâm đơn đã giao
  if (order.isLate) {
    firstLate = order.number;
    break;                                     // đã có kết quả, dừng
  }
}
```

Kiểu `FilterRule | undefined` nghĩa là "một `FilterRule`, **hoặc** `undefined` nếu không có".

## Đề bài

Trong `work.ts`:

1. `firstExclusion(rules)` trả về rule **đầu tiên** có `operator` là `'Is not'`, hoặc `undefined` nếu không có. Dùng `for…of` và `break`.
2. `valuesOf(rules)` trả về mảng `value` của các rule theo thứ tự, **bỏ qua** những rule có `value` rỗng (`''`). Dùng `for…of`, `continue` và `push`.

## Kiểm tra ẩn

- Danh sách có hai rule `'Is not'` (phải lấy cái đầu), không có rule nào, danh sách rỗng.
- Operator viết khác như `'Is'` hay `'is not'` không được tính.
- Có `for…of`, `break`, `continue`; không dùng `.find`, `.filter`, `.map`, `.forEach`.
