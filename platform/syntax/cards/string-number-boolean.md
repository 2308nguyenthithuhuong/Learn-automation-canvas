---
id: string-number-boolean
title: string / number / boolean — ba kiểu dữ liệu cơ bản
cat: A
summary: Chữ (string), số (number) và đúng/sai (boolean) là ba loại giá trị bạn gặp ở mọi dòng test.
related: typeof, null-undefined, template-literal, strict-equality, ts-type-annotation
---

## Là gì

Mọi giá trị trong chương trình đều thuộc một **kiểu** (type). Ba kiểu cơ bản nhất:

| Kiểu | Là gì | Ví dụ |
|---|---|---|
| **string** (chuỗi) | chữ, văn bản; luôn nằm trong dấu nháy | `'SO-10001'`, `"Open"`, `` `P100` `` |
| **number** (số) | số nguyên hoặc số thập phân, **không** có dấu nháy | `12`, `-3`, `3.5`, `10_000` |
| **boolean** | chỉ có hai giá trị: đúng hoặc sai | `true`, `false` |

Vì sao tester phải quan tâm? Vì **chữ `"12"` và số `12` là hai thứ khác nhau**. Mọi thứ đọc từ màn hình (nội dung một ô trong bảng, một ô nhập) đều là **chuỗi**. Nếu bạn muốn so sánh với số lượng mong đợi `12`, phải đổi chuỗi sang số trước, nếu không phép so sánh [`===`](#/syntax/strict-equality) sẽ trả về `false`.

## Cú pháp

```ts
const text = 'chữ';            // string: nháy đơn
const text2 = "chữ";           // string: nháy kép (giống hệt)
const text3 = `chữ ${biến}`;   // string: dấu backtick, chèn được biến (template literal)
const n = 42;                  // number
const ok = true;               // boolean

Number('12')     // chuỗi → số: 12
String(12)       // số → chuỗi: '12'
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = 'SO-10001';    // string
const quantity = 12;           // number
const isUrgent = false;        // boolean

console.log(typeof orderId, typeof quantity, typeof isUrgent);
```

Chữ "12" không bằng số 12:

```ts try
const cellText = '12';                 // đọc từ một ô của bảng: luôn là chuỗi
console.log(cellText === 12);          // false
console.log(Number(cellText) === 12);  // true
console.log(cellText + 1);             // '121'  ← nối chuỗi, không cộng!
console.log(Number(cellText) + 1);     // 13
```

Một vài thao tác hay dùng của từng kiểu:

```ts try
// string
const status = 'In Transit';
console.log(status.length);           // 10 (số ký tự)
console.log(status.toUpperCase());    // IN TRANSIT
console.log(status.includes('Trans'));// true

// number
console.log(7 / 2, 7 % 2);            // 3.5 1 (% là phép chia lấy dư)
console.log((3.14159).toFixed(2));    // '3.14' (kết quả là chuỗi)

// boolean
const hasAlert = true;
console.log(!hasAlert);               // false (! đảo ngược)
```

## Đổi kiểu: những kết quả cần nhớ

| Biểu thức | Kết quả | Ghi chú |
|---|---|---|
| `Number('12')` | `12` | |
| `Number(' 12 ')` | `12` | khoảng trắng hai đầu được bỏ qua |
| `Number('12 pcs')` | `NaN` | ⚠️ có chữ → "Not a Number" |
| `Number('')` | `0` | ⚠️ chuỗi rỗng thành 0 |
| `parseInt('12 pcs', 10)` | `12` | đọc số ở đầu chuỗi |
| `parseFloat('3.5 kg')` | `3.5` | |
| `String(12)` | `'12'` | |

```ts try
console.log(Number('12 pcs'));          // NaN
console.log(Number.isNaN(Number('abc'))); // true: cách đúng để hỏi "có phải NaN không"
console.log(parseInt('12 pcs', 10));    // 12
```

## Lỗi hay gặp

- **So sánh chuỗi với số**: `'12' === 12` là `false`. Đổi kiểu trước bằng `Number(...)`.
- **Cộng chuỗi với số**: `'5' + 1` là `'51'` vì dấu `+` gặp chuỗi thì **nối**. Các dấu `-`, `*`, `/` thì lại đổi sang số (`'5' - 1` là `4`), rất dễ nhầm. Luôn đổi kiểu rõ ràng.
- **Viết `'true'` thay vì `true`**: `'true'` (có nháy) là một chuỗi, không phải boolean.
- **So sánh với `NaN`**: `x === NaN` luôn `false`, kể cả khi `x` là `NaN`. Dùng `Number.isNaN(x)`.
- **Số thập phân không chính xác tuyệt đối**: `0.1 + 0.2` ra `0.30000000000000004`. Khi so sánh tiền hoặc số thập phân, làm tròn trước (`toFixed`) hoặc so sánh với sai số nhỏ.
