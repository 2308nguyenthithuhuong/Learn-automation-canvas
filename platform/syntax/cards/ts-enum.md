---
id: ts-enum
title: enum Role { A = 'label', ... } / Object.values(Role) — tập giá trị có tên
cat: A
summary: enum khai báo một nhóm hằng có tên (Role.Planner) mang giá trị chuỗi; khác type, nó tồn tại lúc chạy nên duyệt được bằng Object.values.
related: as-const, ts-union-literal, object-entries, keyof-typeof
---

## Là gì

Một ứng dụng có các **vai trò** (role) cố định: người lập kế hoạch, người duyệt, quản trị viên. Mỗi vai trò có một **nhãn** hiển thị trên màn hình (`'Supply Planner'`). Bạn muốn:
- gọi chúng bằng **tên** trong code (`Role.Planner`) thay vì gõ lại chuỗi dài, dễ sai;
- có **kiểu** `Role` để hàm chỉ nhận vai trò hợp lệ;
- **duyệt** được mọi vai trò (ví dụ để kiểm tra danh sách chọn vai trò hiển thị đủ).

**`enum`** (enumeration, "liệt kê") làm cả ba. Khác với `type` hay `interface`, một enum **tồn tại lúc chạy**: TypeScript biến nó thành một object JavaScript thật, nên `Object.values(Role)` cho ra mảng các nhãn.

Luôn dùng **enum chuỗi** (mỗi thành viên `= 'giá trị'`). Enum số (không gán giá trị) có những hành vi khó đoán khi duyệt.

## Cú pháp

```ts
enum Role {
  Planner = 'Supply Planner',
  Approver = 'Approver',
  Admin = 'Administrator',
}

Role.Planner               // 'Supply Planner'
function f(role: Role) {}  // chỉ nhận thành viên của Role
Object.values(Role)        // ['Supply Planner', 'Approver', 'Administrator']
Object.keys(Role)          // ['Planner', 'Approver', 'Admin']
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
enum Role {
  Planner = 'Supply Planner',
  Approver = 'Approver',
  Admin = 'Administrator',
}

function switchTo(role: Role): string {
  return `switching to "${role}"`;
}

console.log(Role.Planner);              // Supply Planner
console.log(switchTo(Role.Admin));
console.log(Object.values(Role));       // các nhãn
console.log(Object.keys(Role));         // các tên
// switchTo('Admin');                   // tsc: Argument of type '"Admin"' is not assignable to parameter of type 'Role'
```

Kiểm tra danh sách vai trò trên màn hình có đủ không:

```ts try
enum Role {
  Planner = 'Supply Planner',
  Approver = 'Approver',
  Admin = 'Administrator',
}

const shownInPicker = ['Supply Planner', 'Administrator'];   // giả sử đọc từ màn hình
const missing = Object.values(Role).filter((label) => !shownInPicker.includes(label));
console.log(missing.length === 0 ? 'all roles shown' : `missing: ${missing.join(', ')}`);
```

Bẫy của enum số:

```ts try
enum Level { Low, High }          // không gán giá trị → 0, 1
console.log(Level.Low, Level.High);    // 0 1
console.log(Object.values(Level));     // [ 'Low', 'High', 0, 1 ] ← lẫn cả tên lẫn số
```

## So sánh với `as const`

Nhiều dự án thay enum bằng một object [`as const`](#/syntax/as-const) và [`keyof typeof`](#/syntax/keyof-typeof):

```ts
const ROLES = { Planner: 'Supply Planner', Admin: 'Administrator' } as const;
type Role = (typeof ROLES)[keyof typeof ROLES];   // 'Supply Planner' | 'Administrator'
```

Cách này là JavaScript thuần (không có cú pháp riêng của TypeScript) và cho phép truyền thẳng chuỗi `'Administrator'`. Enum chặt hơn: bắt buộc dùng `Role.Admin`. Cả hai đều ổn; theo quy ước của dự án.

## Lỗi hay gặp

- **Truyền chuỗi thay vì thành viên enum**: `switchTo('Administrator')` lỗi với enum chuỗi. Dùng `Role.Admin`.
- **Dùng enum số rồi duyệt bằng `Object.values`**: ra lẫn cả tên và số. Dùng enum chuỗi.
- **Nhầm tên và giá trị**: `Role.Admin` là **tên** trong code; giá trị của nó (`'Administrator'`) mới là chữ hiển thị.
- **`const enum`**: bị xóa hẳn khi biên dịch nên **không** duyệt được bằng `Object.values`, và một số công cụ không hỗ trợ. Tránh trong code test.
