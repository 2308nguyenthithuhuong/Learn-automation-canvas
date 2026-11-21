---
id: if-else
title: if / else if / else — rẽ nhánh theo điều kiện
cat: A
summary: Chạy một khối code khi điều kiện đúng, khối khác khi sai; else if kiểm tra thêm các điều kiện tiếp theo.
related: strict-equality, logical-operators, ternary, ts-narrowing, throw-error
---

## Là gì

Chương trình thường phải **quyết định**: nếu đơn trễ thì gắn nhãn "Late", nếu không thì "On time"; nếu không tìm thấy hàng thì báo lỗi. **`if`** ("nếu") chạy một khối code chỉ khi điều kiện đúng. **`else`** ("ngược lại") chạy khi điều kiện sai. **`else if`** ("còn nếu") kiểm tra thêm một điều kiện khác.

JavaScript kiểm tra **từ trên xuống**, và chỉ chạy **nhánh đầu tiên** có điều kiện đúng; các nhánh sau bị bỏ qua.

## Cú pháp

```ts
if (điềuKiện1) {
  // chạy khi điềuKiện1 đúng
} else if (điềuKiện2) {
  // chạy khi điềuKiện1 sai và điềuKiện2 đúng
} else {
  // chạy khi mọi điều kiện trên đều sai
}
```

- `else if` và `else` là **tùy chọn**; có bao nhiêu `else if` cũng được.
- Điều kiện luôn nằm trong ngoặc tròn `( )`.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const delayDays = 4;

if (delayDays <= 0) {
  console.log('On time');
} else if (delayDays < 7) {
  console.log('Late');           // ← nhánh này chạy
} else {
  console.log('Very late');
}
```

Thứ tự nhánh quan trọng: điều kiện **hẹp hơn** phải đứng **trước**:

```ts try
function label(qty: number): string {
  if (qty === 0) return 'empty';
  if (qty < 10) return 'low';
  return 'ok';
}
console.log(label(0), label(5), label(50));

// Sai thứ tự: qty < 10 đứng trước nên 0 không bao giờ ra 'empty'
function labelWrong(qty: number): string {
  if (qty < 10) return 'low';
  if (qty === 0) return 'empty';
  return 'ok';
}
console.log(labelWrong(0));   // 'low'
```

"Mệnh đề bảo vệ" (guard clause): kiểm tra trường hợp xấu trước rồi thoát, phần còn lại không phải lồng sâu:

```ts try
function firstAlert(alerts: string[]): string {
  if (alerts.length === 0) {
    return '(none)';
  }
  return alerts[0];
}
console.log(firstAlert([]), firstAlert(['LATE', 'PEND-CONF']));
```

## Lỗi hay gặp

- **Dùng `=` thay vì `===`** trong điều kiện: `if (status = 'Open')` là gán. Xem [===](#/syntax/strict-equality).
- **Dấu `;` ngay sau `if (...)`**: `if (x > 0); { ... }` → khối `{ }` luôn chạy, vì `;` đã kết thúc `if`.
- **Bỏ `{ }` rồi thêm dòng thứ hai**: không có ngoặc nhọn thì `if` chỉ áp dụng cho **một** dòng ngay sau nó. Luôn dùng `{ }` khi có hơn một dòng.
- **Viết `else if` thành `elseif` hoặc `elif`**: phải có dấu cách: `else if`.
- **Sai thứ tự nhánh** (ví dụ trên): nhánh rộng nuốt mất nhánh hẹp.
- **Kiểm tra bằng truthy khi 0 là hợp lệ**: `if (quantity)` bỏ qua `quantity = 0`. Viết rõ `if (quantity !== undefined)`.
