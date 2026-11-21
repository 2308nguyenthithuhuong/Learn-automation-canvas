---
id: array-some-every
title: list.some(...) / list.every(...) — có ÍT NHẤT MỘT / TẤT CẢ thỏa không?
cat: A
summary: some trả về true nếu ít nhất một phần tử thỏa điều kiện; every trả về true nếu mọi phần tử đều thỏa.
related: array-filter, array-find, array-includes, logical-operators, higher-order-function
---

## Là gì

Hai câu hỏi có/không về **cả danh sách**:

- **`.some(fn)`**: "có **ít nhất một** phần tử thỏa không?" Ví dụ: có hàng nào bị trễ không?
- **`.every(fn)`**: "**tất cả** phần tử đều thỏa chứ?" Ví dụ: mọi hàng đều thuộc nhà máy P100?

Cả hai trả về `true` hoặc `false`, và **dừng sớm** khi đã biết đáp án (`some` dừng ở phần tử đúng đầu tiên, `every` dừng ở phần tử sai đầu tiên).

Đây là cách viết gọn của `||` và `&&` cho cả một danh sách.

## Cú pháp

```ts
mảng.some((x) => điềuKiện)    // true nếu có ≥ 1 phần tử đúng
mảng.every((x) => điềuKiện)   // true nếu mọi phần tử đều đúng
```

Trường hợp mảng **rỗng**: `[].some(...)` là `false`, `[].every(...)` là **`true`** (không có phần tử nào vi phạm).

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const rows = [
  { id: 'SO-1', plant: 'P100', delay: 0 },
  { id: 'SO-2', plant: 'P100', delay: 4 },
];

console.log(rows.some((r) => r.delay > 0));        // true: có đơn trễ
console.log(rows.every((r) => r.plant === 'P100')); // true: tất cả ở P100
console.log(rows.every((r) => r.delay === 0));     // false
```

Kiểm tra "danh sách cảnh báo có chứa một trong các mã":

```ts try
const alerts = ['LATE', 'PEND-CONF'];
const wanted = ['NO-STOCK', 'LATE'];

const hasAny = wanted.some((code) => alerts.includes(code));    // có ít nhất một
const hasAll = wanted.every((code) => alerts.includes(code));   // có đủ cả
console.log(hasAny, hasAll);   // true false
```

Bẫy của mảng rỗng:

```ts try
const rows: { plant: string }[] = [];   // ví dụ: bảng chưa kịp tải
console.log(rows.every((r) => r.plant === 'P100'));   // true ← nguy hiểm!

// Kiểm tra an toàn: phải có hàng VÀ tất cả đều đúng
const ok = rows.length > 0 && rows.every((r) => r.plant === 'P100');
console.log(ok);   // false
```

## Lỗi hay gặp

- **Tin `every` trên mảng rỗng**: nó luôn `true`. Một test "mọi hàng đều đúng" sẽ **xanh** khi bảng chưa tải xong. Luôn kiểm tra thêm `length > 0`.
- **Dùng `filter(...).length > 0`**: chạy được nhưng duyệt hết mảng; `some` ngắn và rõ hơn.
- **Nhầm `some` với `includes`**: `includes(x)` so sánh trực tiếp bằng `===`; `some(fn)` nhận một **hàm** điều kiện. `alerts.some('LATE')` là lỗi.
- **Quên `return`** khi viết thân hàm trong `{ }`.
