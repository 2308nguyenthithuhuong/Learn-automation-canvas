# A3-05 — Spread `...` và rest parameter

Ba dấu chấm `...` có hai vai trò, tuỳ chỗ đứng.

### Spread — "trải" nội dung ra

[A] **Object spread** `{ ...a, ...b }` — tạo object **mới**, chép mọi property của `a` rồi của `b`. Trùng tên thì cái **sau thắng**. Đây là cách chuẩn để gộp "giá trị mặc định" với "những gì test muốn đổi":

```ts
const DEFAULTS = { quantity: 10, plant: 'P100', stage: 'Created', prioritized: false };
const spec = { ...DEFAULTS, stage: 'In Transit' };
// { quantity: 10, plant: 'P100', stage: 'In Transit', prioritized: false }
// DEFAULTS không bị đổi
```

[A] **Array spread** `[...list, x]` — mảng **mới** gồm các phần tử của `list` rồi thêm `x`. Khác với `push`, mảng cũ giữ nguyên. Hữu ích khi nhiều test dùng chung một mảng gốc: không test nào được phép làm bẩn nó.

`Partial<SeedSpec>` nghĩa là "một `SeedSpec` mà mọi property đều không bắt buộc" — người gọi chỉ đưa những gì muốn đổi.

### Rest — "gom" phần còn lại lại

[A] **Rest parameter** `(...codes: string[])` — hàm nhận **bao nhiêu tham số cũng được**, gom vào một mảng:

```ts
function countCodes(...codes: string[]): number {
  return codes.length;
}
countCodes('LATE');                       // 1
countCodes('LATE', 'DUE-SOON', 'NO-ETA'); // 3
countCodes();                             // 0
```

Rest parameter phải đứng **cuối cùng**: `(alerts: Alert[], ...codes: string[])`.

## Đề bài

Trong `work.ts` đã có `DEFAULTS`.

1. `withDefaults(spec)` — trả về một `SeedSpec` đầy đủ: lấy `DEFAULTS`, ghi đè bằng những gì có trong `spec`. Không sửa `DEFAULTS`.
2. `appendRule(list, rule)` — trả về mảng **mới** có thêm `rule` ở cuối. Không sửa `list`.
3. `hasCodes(alerts, ...codes)` — chữ ký đã có sẵn rest parameter. Bên trong hàm, `codes` là một `string[]` bình thường. Trả `true` khi mỗi code được truyền vào đều có alert. Không truyền code nào → `true`.

## Kiểm tra ẩn

- `withDefaults` với spec rỗng, spec đổi nhiều property, spec có `prioritized: true` hoặc `quantity: 0`; `DEFAULTS` không đổi sau mọi lời gọi.
- `appendRule` không sửa mảng gốc và trả về một mảng khác.
- `hasCodes` với 0, 1 và 3 code.
- Có `{ ...DEFAULTS, ...`, `[...`, `...codes: string[]`; không dùng `Object.assign`, `.push`, `.concat`.
