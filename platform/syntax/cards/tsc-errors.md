---
id: tsc-errors
title: đọc lỗi tsc: file(dòng,cột): error TSxxxx — hiểu và sửa lỗi biên dịch
cat: A
summary: Mỗi lỗi của trình biên dịch TypeScript cho biết file, dòng, cột, mã lỗi và thông điệp; đọc chậm từng phần và sửa đúng nguyên nhân, đừng bịt bằng any hay @ts-ignore.
related: ts-type-annotation, ts-any-unknown, ts-optional-property, ts-nullable, function
---

## Là gì

**`tsc`** là trình biên dịch (compiler) TypeScript: nó đọc code của bạn, kiểm tra kiểu, và báo các chỗ không khớp **trước khi** chạy. Mỗi lỗi là một **bug được bắt sớm**. Kỹ năng quan trọng là **đọc** được nó:

```
work.ts(12,25): error TS2551: Property 'materail' does not exist on type 'OrderLine'. Did you mean 'material'?
└─file─┘ │  │          └─mã─┘ └──────────────────────── thông điệp ────────────────────────────────────────┘
        dòng cột
```

- **file(dòng,cột)**: nơi TypeScript *phát hiện* vấn đề. Nguyên nhân có thể ở chỗ khác (ví dụ ở khai báo kiểu).
- **mã `TSxxxx`**: loại lỗi. Tra mã là tìm được giải thích.
- **thông điệp**: đọc chậm; nó thường nói *kiểu nào* không khớp với *kiểu nào*, và đôi khi gợi ý cách sửa ("Did you mean…").

Một số trình soạn thảo hiện cùng lỗi đó dưới dạng gạch đỏ; rê chuột để đọc.

## Cú pháp

Các mã hay gặp nhất và cách sửa thường gặp:

| Mã | Thông điệp (rút gọn) | Thường do | Sửa |
|---|---|---|---|
| TS2322 | Type 'X' is not assignable to type 'Y' | gán sai kiểu | đổi giá trị, hoặc sửa kiểu khai báo nếu nó sai |
| TS2345 | Argument of type 'X' is not assignable to parameter of type 'Y' | truyền sai kiểu vào hàm | đổi kiểu trước khi truyền (`Number(text)`) |
| TS2339 / TS2551 | Property 'x' does not exist on type 'T' | gõ sai tên, hoặc dùng thuộc tính của một nhánh union | sửa tên; thu hẹp kiểu trước |
| TS2554 | Expected 2 arguments, but got 1 | gọi hàm sai số tham số | thêm/bớt tham số, hoặc cho tham số giá trị mặc định |
| TS18048 / TS2532 | 'x' is possibly 'undefined' | dùng giá trị optional như bắt buộc | `?? mặcĐịnh`, `?.`, hoặc kiểm tra rồi throw |
| TS18046 | 'error' is of type 'unknown' | đọc `error.message` trong catch | `instanceof Error` |
| TS7006 | Parameter 'x' implicitly has an 'any' type | tham số không có kiểu | ghi kiểu |
| TS2304 | Cannot find name 'x' | biến chưa khai báo / quên import | khai báo hoặc `import` |
| TS2307 | Cannot find module '...' | sai đường dẫn import / alias | sửa đường dẫn, kiểm tra `paths` |
| TS1308 | 'await' ... only allowed within async functions | thiếu `async` | thêm `async` |

## Ví dụ — sửa và bấm ▶ Thử ngay

Ô chạy thử **không** kiểm tra kiểu (nó chỉ xóa kiểu rồi chạy), nên các lỗi dưới đây được ghi trong chú thích. Bản đã sửa thì chạy được:

```ts try
interface OrderLine { id: string; material: string; quantity: number; confirmed?: number }

// Trước khi sửa (mỗi dòng là một lỗi tsc):
//   return line.quantity - line.confirmed;        TS18048: 'line.confirmed' is possibly 'undefined'
//   return `${line.id} / ${line.materail}`;       TS2551: Did you mean 'material'?
//   openQuantity(line, 0);                        TS2554: Expected 1 arguments, but got 2
//   const total: string = openQuantity(line);     TS2322: Type 'number' is not assignable to type 'string'

function openQuantity(line: OrderLine): number {
  return line.quantity - (line.confirmed ?? 0);
}
function lineLabel(line: OrderLine): string {
  return `${line.id} / ${line.material}`;
}

const line: OrderLine = { id: 'L1', material: 'M-77', quantity: 10 };
const total: number = openQuantity(line);
console.log(lineLabel(line), total);
```

Đọc kỹ thông điệp "không gán được": nó nói giá trị **có** kiểu gì và chỗ nhận **cần** kiểu gì:

```ts try
// const qty: number = '12';
//   TS2322: Type 'string' is not assignable to type 'number'.
//                 ^^^^^^ bạn đưa vào               ^^^^^^ chỗ này cần
const cellText = '12';
const qty: number = Number(cellText);   // sửa đúng nguyên nhân: đổi kiểu
console.log(qty + 1);
```

## Lỗi hay gặp

- **Bịt miệng trình biên dịch**: thêm `any`, `as ...`, dấu `!`, hay `// @ts-ignore` làm lỗi **biến khỏi màn hình** nhưng bug vẫn còn và sẽ nổ lúc chạy. Sửa nguyên nhân.
- **Sửa lỗi cuối cùng trước**: một lỗi ở đầu (ví dụ sai kiểu khai báo) có thể gây ra hàng loạt lỗi phía sau. Sửa từ **lỗi đầu tiên**, chạy lại, rồi xem tiếp.
- **Chỉ nhìn dòng báo lỗi**: nguyên nhân có thể ở khai báo kiểu hoặc ở chỗ gọi hàm. Đọc thông điệp để biết hai kiểu nào xung đột, rồi tìm nơi mỗi kiểu được tạo ra.
- **Đổi kiểu khai báo cho "hợp" với giá trị sai**: nếu `quantity` phải là số mà bạn đổi interface thành `string` để hết lỗi, bạn vừa giấu bug. Hỏi: "giá trị sai, hay kiểu sai?".
- **Bỏ qua gợi ý "Did you mean"**: 90% lỗi TS2551 là gõ sai tên và gợi ý đã cho sẵn tên đúng.
