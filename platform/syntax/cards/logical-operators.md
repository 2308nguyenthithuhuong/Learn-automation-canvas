---
id: logical-operators
title: && / || / ! — và, hoặc, phủ định
cat: A
summary: Ghép nhiều điều kiện: && (và) đúng khi cả hai đúng, || (hoặc) đúng khi một trong hai đúng, ! đảo ngược.
related: strict-equality, if-else, nullish-coalescing, ternary
---

## Là gì

Điều kiện trong thực tế hiếm khi chỉ có một vế: "đơn **đang mở và** trễ hơn 3 ngày", "trạng thái là **Open hoặc** In Transit", "**không** có cảnh báo". Ba toán tử logic giúp ghép điều kiện:

| Toán tử | Đọc là | `true` khi |
|---|---|---|
| `a && b` | a **và** b | cả hai đều đúng |
| `a \|\| b` | a **hoặc** b | ít nhất một vế đúng |
| `!a` | **không** a | a sai |

## Cú pháp

```ts
điềuKiện1 && điềuKiện2
điềuKiện1 || điềuKiện2
!điềuKiện
(a || b) && c        // dùng ngoặc để rõ thứ tự
```

Bảng chân trị:

| a | b | `a && b` | `a \|\| b` | `!a` |
|---|---|---|---|---|
| true | true | true | true | false |
| true | false | false | true | false |
| false | true | false | true | true |
| false | false | false | false | true |

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const status = 'Open';
const delayDays = 5;
const alerts: string[] = [];

const isLateOpen = status === 'Open' && delayDays > 3;
const isActive = status === 'Open' || status === 'In Transit';
const hasNoAlert = !(alerts.length > 0);

console.log(isLateOpen, isActive, hasNoAlert);   // true true true
```

**Ngắn mạch** (short-circuit): JavaScript dừng ngay khi đã biết kết quả. `a && b` không tính `b` nếu `a` sai. Nhờ vậy có thể viết "kiểm tra có tồn tại rồi mới đọc":

```ts try
const row: { plant: string } | undefined = undefined;

// Nếu row là undefined thì dừng ở vế trái, không đọc row.plant → không lỗi
console.log(row && row.plant === 'P100');   // undefined (coi như sai)
```

`&&` và `||` thật ra trả về **một trong hai giá trị**, không nhất thiết là `true`/`false`:

```ts try
console.log('A' || 'B');   // 'A'  (vế trái "truthy" → lấy luôn)
console.log('' || 'B');    // 'B'  (vế trái "falsy" → lấy vế phải)
console.log(0 || 10);      // 10   ⚠️ số 0 bị coi là "falsy"
console.log(0 ?? 10);      // 0    ← ?? chỉ thay null/undefined
```

Những giá trị bị coi là **falsy** (giống `false`): `false`, `0`, `''` (chuỗi rỗng), `null`, `undefined`, `NaN`. Mọi giá trị khác là **truthy**.

## Lỗi hay gặp

- **Viết `&` hoặc `|` (một dấu)**: đó là phép toán trên bit, không phải logic. Luôn hai dấu `&&`, `||`.
- **Viết tắt sai**: `status === 'Open' || 'In Transit'` luôn truthy (vì `'In Transit'` là chuỗi khác rỗng). Phải lặp lại biến: `status === 'Open' || status === 'In Transit'`.
- **Dùng `||` cho giá trị mặc định khi `0` hoặc `''` là hợp lệ**: `quantity || 1` biến `0` thành `1`. Dùng [`??`](#/syntax/nullish-coalescing).
- **Quên ngoặc khi trộn `&&` và `||`**: `&&` được tính trước `||`. Thêm ngoặc cho rõ: `(a || b) && c`.
- **`!` đặt sai chỗ**: `!alerts.length > 0` nghĩa là `(!alerts.length) > 0`. Viết `!(alerts.length > 0)` hoặc `alerts.length === 0`.
