---
id: array-push-splice
title: .push(...) / .splice(i, 1) — thêm và xóa phần tử của mảng
cat: A
summary: push thêm phần tử vào cuối mảng; splice(i, n) xóa n phần tử bắt đầu từ vị trí i; cả hai sửa trực tiếp mảng gốc.
related: array-literal, for-loop, array-filter, spread
---

## Là gì

Mảng thay đổi trong lúc test chạy: bạn **thu thập** các lỗi tìm được vào một danh sách, hoặc **loại bỏ** các mã đã xử lý xong.

- **`.push(x)`** thêm `x` vào **cuối** mảng. Có thể thêm nhiều phần tử cùng lúc: `.push(a, b)`.
- **`.splice(i, n)`** **xóa** `n` phần tử bắt đầu từ vị trí `i`. Dạng hay gặp nhất là `.splice(i, 1)`: xóa đúng một phần tử ở vị trí `i`.

Cả hai **sửa trực tiếp** mảng gốc (gọi là *mutate*). Nếu bạn không muốn sửa mảng gốc, hãy tạo mảng mới bằng [`.filter`](#/syntax/array-filter) hoặc [spread](#/syntax/spread).

Một vài phương thức họ hàng:

| Phương thức | Làm gì |
|---|---|
| `.push(x)` | thêm vào cuối |
| `.pop()` | lấy ra (và xóa) phần tử cuối |
| `.unshift(x)` | thêm vào đầu |
| `.shift()` | lấy ra (và xóa) phần tử đầu |
| `.splice(i, n)` | xóa n phần tử từ vị trí i; trả về mảng các phần tử đã xóa |
| `.indexOf(x)` | vị trí của x, hoặc `-1` nếu không có |

## Cú pháp

```ts
list.push(phầnTử);
list.push(a, b, c);
list.splice(viTrí, sốLượngXóa);
const i = list.indexOf(giáTrị);   // tìm vị trí trước khi xóa
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const problems: string[] = [];
problems.push('SO-1: missing plant');
problems.push('SO-4: negative quantity');
console.log(problems.length);   // 2
console.log(problems);
```

Xóa một phần tử theo giá trị: tìm vị trí rồi splice:

```ts try
const codes = ['LATE', 'PEND-CONF', 'NO-STOCK'];
const i = codes.indexOf('PEND-CONF');   // 1
if (i !== -1) codes.splice(i, 1);
console.log(codes);   // [ 'LATE', 'NO-STOCK' ]
```

Xóa nhiều phần tử trong vòng lặp: **chạy ngược** từ cuối về đầu. Nếu chạy xuôi, khi xóa một phần tử, các phần tử sau dồn lên một vị trí và bạn bỏ sót phần tử kế tiếp:

```ts try
const qty = [0, 0, 5, 0, 7];

// SAI: chạy xuôi
const wrong = [...qty];
for (let i = 0; i < wrong.length; i++) {
  if (wrong[i] === 0) wrong.splice(i, 1);
}
console.log(wrong);   // [ 0, 5, 7 ]  ← sót một số 0

// ĐÚNG: chạy ngược
const right = [...qty];
for (let i = right.length - 1; i >= 0; i--) {
  if (right[i] === 0) right.splice(i, 1);
}
console.log(right);   // [ 5, 7 ]
```

## Lỗi hay gặp

- **Gán kết quả của push**: `list = list.push(x)` sai. `push` trả về **độ dài mới** (một số), không phải mảng. Chỉ viết `list.push(x);`.
- **`splice(i)` thiếu tham số thứ hai**: xóa **tất cả** từ vị trí `i` tới cuối. Muốn xóa một phần tử: `splice(i, 1)`.
- **Nhầm `splice` với `slice`**: `slice(a, b)` *sao chép* một đoạn và **không** sửa mảng gốc; `splice` *cắt* khỏi mảng gốc.
- **splice với `-1`**: nếu `indexOf` không tìm thấy, nó trả `-1`, và `splice(-1, 1)` xóa **phần tử cuối**! Luôn kiểm tra `i !== -1`.
- **Xóa khi chạy xuôi**: bỏ sót phần tử (ví dụ trên). Chạy ngược, hoặc dùng `filter` tạo mảng mới.
