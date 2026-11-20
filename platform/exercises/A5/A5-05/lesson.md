# A5-05 — `enum`: danh sách role có tên

Ứng dụng doanh nghiệp có nhiều **role** (vai trò người dùng). Trên giao diện, role hiện bằng nhãn dài như `'Supply Planner'`; trong code ta muốn một cái tên ngắn, không gõ sai được.

[A] **`enum`** — một tập hằng số có tên:

```ts
export enum Color {
  Red = 'red',
  Green = 'green',
}

Color.Red;               // 'red'  (the value is a string)
Object.values(Color);    // ['red', 'green']
```

Mỗi thành viên có **tên** (`Red`, dùng trong code) và **giá trị** (`'red'`, thứ thật sự được lưu/hiển thị).

Điểm khác với union `'red' | 'green'` (A5-03): một tham số kiểu `Color` **không nhận chuỗi trần**, chỉ nhận `Color.Red`, `Color.Green`:

```ts
function paint(c: Color) { ... }
paint(Color.Red);   // ok
paint('red');       // error: '"red"' is not assignable to parameter of type 'Color'
```

Nhờ đó, ai đọc `switchRole(page, Role.Planner)` biết chắc đó là một role có thật, và đổi nhãn chỉ cần sửa một chỗ.

Muốn đổi một chuỗi (ví dụ đọc từ giao diện) thành `Role`, **tìm** nó trong các giá trị của enum — đừng ép kiểu bằng `as`, vì `as` không kiểm tra gì cả:

```ts
const found = Object.values(Color).find((c) => c === text);   // Color | undefined
```

## Đề bài

Trong `work.ts`:

1. Hoàn thành `enum Role` với 5 thành viên:

   | Tên | Giá trị (nhãn hiển thị) |
   |---|---|
   | `Super` | `'Super Role'` |
   | `Planner` | `'Supply Planner'` |
   | `Approver` | `'Order Approver'` |
   | `Logistics` | `'Logistics Manager'` |
   | `Viewer` | `'Read Only'` |

2. `roleFromLabel(label)` — trả về thành viên `Role` có nhãn đó (bỏ khoảng trắng thừa hai đầu); nhãn lạ → `throw new Error` có thông điệp chứa nhãn đó.
3. `canApprove(role)` — chỉ `Super` và `Approver` được duyệt.

## Kiểm tra ẩn

- Mọi role, nhãn có khoảng trắng thừa, nhãn sai hoa thường (phải báo lỗi).
- Trình biên dịch phải từ chối `canApprove('Super Role')` (chuỗi trần) — chỉ nhận `Role.Super`.
