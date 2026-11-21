---
id: ternary
title: điều_kiện ? a : b — toán tử ba ngôi
cat: A
summary: Biểu thức chọn một trong hai giá trị: a nếu điều kiện đúng, b nếu sai; một if/else rút gọn cho ra giá trị.
related: if-else, logical-operators, template-literal
---

## Là gì

Rất hay gặp trường hợp chỉ cần **chọn một giá trị** theo điều kiện: chữ `'alert'` hay `'alerts'`, nhãn `'Late'` hay `'On time'`. Viết `if/else` với một biến `let` thì dài. **Toán tử ba ngôi** (ternary operator, có ba phần) làm việc đó trong một dòng:

> *điều kiện* **?** *giá trị nếu đúng* **:** *giá trị nếu sai*

Khác với `if`, ternary là một **biểu thức** (expression): nó *cho ra một giá trị*, nên đặt được ở bất cứ đâu cần giá trị: sau `const x =`, sau `return`, bên trong `${ }` của [template literal](#/syntax/template-literal), làm tham số của hàm.

## Cú pháp

```ts
const kếtQuả = điềuKiện ? giáTrịNếuĐúng : giáTrịNếuSai;
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const delayDays = 3;

// với if / else
let label1: string;
if (delayDays > 0) {
  label1 = 'Late';
} else {
  label1 = 'On time';
}

// với ternary: một dòng, dùng được const
const label2 = delayDays > 0 ? 'Late' : 'On time';

console.log(label1, label2);
```

Trong template literal: số ít / số nhiều:

```ts try
function summary(count: number): string {
  return `${count} ${count === 1 ? 'alert' : 'alerts'}`;
}
console.log(summary(1));   // 1 alert
console.log(summary(3));   // 3 alerts
```

Lồng nhiều tầng (chỉ nên dùng khi thật ngắn và xuống dòng cho dễ đọc):

```ts try
function grade(delayDays: number): string {
  return delayDays <= 0 ? 'On time'
    : delayDays < 7 ? 'Late'
    : 'Very late';
}
console.log(grade(0), grade(2), grade(9));
```

## Khi nào dùng / khi nào không

- **Dùng** khi cần chọn **một giá trị** giữa hai lựa chọn.
- **Không dùng** khi mỗi nhánh phải *làm việc* (gọi nhiều hàm, in log, throw…): dùng [`if / else`](#/syntax/if-else), dễ đọc hơn.
- **Tránh** lồng quá hai tầng.

## Lỗi hay gặp

- **Thiếu phần `:`**: `x > 0 ? 'Late'` → lỗi cú pháp. Ternary luôn cần cả hai nhánh.
- **Đổi chỗ hai nhánh**: phần sau `?` là khi **đúng**, phần sau `:` là khi **sai**.
- **Dùng ternary để chạy lệnh**: `ok ? doA() : doB();` chạy được nhưng khó đọc; viết `if/else`.
- **Quên ngoặc khi ghép với `+`**: `'Status: ' + late ? 'Late' : 'OK'` được hiểu là `('Status: ' + late) ? ...`. Thêm ngoặc: `'Status: ' + (late ? 'Late' : 'OK')`.
