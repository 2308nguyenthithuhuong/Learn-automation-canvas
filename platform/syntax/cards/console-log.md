---
id: console-log
title: console.log(...) — in giá trị ra màn hình
cat: A
summary: In một hoặc nhiều giá trị ra cửa sổ kết quả để xem chương trình đang làm gì; console.warn in cảnh báo.
related: const, template-literal, json
---

## Là gì

Chương trình chạy "trong im lặng": bạn không nhìn thấy giá trị của biến nếu không yêu cầu in ra. **`console.log(...)`** in giá trị ra **console** (cửa sổ kết quả, terminal, hoặc báo cáo của test). Đây là công cụ gỡ lỗi (debug) đầu tiên và đơn giản nhất: "biến này lúc này đang chứa gì?".

Các anh em của nó:

| Lệnh | Dùng khi |
|---|---|
| `console.log(...)` | in thông tin bình thường |
| `console.warn(...)` | in **cảnh báo**: có gì đó bất thường nhưng chưa phải lỗi (ví dụ "không tìm thấy dữ liệu, bỏ qua bước dọn dẹp") |
| `console.error(...)` | in lỗi |
| `console.table(...)` | in một mảng object thành bảng |

Lưu ý: `console.log` chỉ để **xem**, nó **không kiểm tra** gì cả. Test không fail chỉ vì bạn in ra một giá trị sai. Muốn test fail khi sai, phải dùng một phép kiểm tra (assertion) hoặc [`throw`](#/syntax/throw-error).

## Cú pháp

```ts
console.log(giáTrị);
console.log(giáTrị1, giáTrị2, ...);       // nhiều giá trị, cách nhau bởi dấu cách
console.log('Nhãn:', giáTrị);             // thêm nhãn cho dễ đọc
console.warn('Cảnh báo:', giáTrị);
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = 'SO-10001';
const quantity = 12;

console.log(orderId);                       // SO-10001
console.log('Quantity:', quantity);         // Quantity: 12
console.log(orderId, quantity, true);       // SO-10001 12 true
console.log(`Order ${orderId} has ${quantity} pcs`);
```

In mảng và object:

```ts try
const alerts = ['LATE', 'PEND-CONF'];
const order = { id: 'SO-1', plant: 'P100', alerts };

console.log(alerts);
console.log(order);
console.log(JSON.stringify(order));   // một dòng chữ, tiện so sánh
```

Cảnh báo không làm dừng chương trình:

```ts try
const rows: string[] = [];
if (rows.length === 0) {
  console.warn('No rows found, skipping cleanup');
}
console.log('still running');
```

## Lỗi hay gặp

- **Viết hoa sai**: `Console.log`, `console.Log` → lỗi `is not defined` / `is not a function`. Đúng là `console.log` (toàn chữ thường).
- **Quên dấu nháy khi in chữ**: `console.log(Hello)` → JavaScript hiểu `Hello` là tên biến → lỗi `Hello is not defined`. Phải viết `console.log('Hello')`.
- **In biến ở trong nháy**: `console.log('orderId')` in ra chữ `orderId`, không in giá trị. Muốn giá trị: `console.log(orderId)`.
- **Để lại hàng loạt `console.log` trong test đã xong**: báo cáo bị rối. Giữ lại những dòng thật sự giúp người đọc hiểu kết quả.
- **Nghĩ rằng in ra là đã kiểm tra**: in không bao giờ làm test fail. Kiểm tra phải dùng assertion.
