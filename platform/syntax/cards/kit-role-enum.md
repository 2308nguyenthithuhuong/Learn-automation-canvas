---
id: kit-role-enum
title: enum Role — tên các vai trò, viết đúng như app viết
cat: C
summary: Role.Super, Role.ReadOnly, Role.Planner là các hằng có giá trị chuỗi 'Super Role', 'Read Only Role', 'Planner Role'; dùng chúng thay cho gõ tay tên vai trò.
related: ts-enum, kit-switch-role, kit-current-role, ts-union-literal, as-const
---

## Là gì

Tài khoản luyện tập có thể đóng ba **vai trò** (role), và mỗi vai trò thấy dashboard, action khác nhau. App hiển thị tên vai trò bằng chữ: `Super Role`, `Read Only Role`, `Planner Role`.

Gõ tay chuỗi đó ở mọi spec rất dễ sai một ký tự (`'Readonly Role'`, `'Planner'`) — và lỗi chỉ lộ ra khi chạy. **`Role`** là một **enum** (danh sách hằng có tên, xem [enum](#/syntax/ts-enum)) gom ba tên đó vào một chỗ. Viết `Role.Planner` thì trình soạn thảo gợi ý, và gõ sai tên là lỗi biên dịch ngay.

## Cú pháp

```ts
import { Role } from '@utils/role';

export enum Role {
  Super = 'Super Role',
  ReadOnly = 'Read Only Role',
  Planner = 'Planner Role',
}

await switchRole(page, Role.Planner);
expect(await currentRole(page)).toBe(Role.Planner);
```

## Bên trong — từng bước

1. Đây là **string enum**: mỗi thành viên có giá trị là một chuỗi. Lúc chạy, `Role.Planner` **chính là** chuỗi `'Planner Role'`.
2. Vì thế nó truyền thẳng được vào hàm nhận `string` (`switchRole(page, name: string)`) và so sánh được với chữ đọc từ giao diện.
3. Không có Playwright nào ở đây — chỉ là TypeScript.

Thử với một object tương đương (enum bị bỏ khi chạy trong hộp thử, nên ta mô phỏng bằng object `as const`):

```ts try
const Role = {
  Super: 'Super Role',
  ReadOnly: 'Read Only Role',
  Planner: 'Planner Role',
} as const;

const labelInThePicker = '  Planner Role '.trim();
console.log(labelInThePicker === Role.Planner);        // true
console.log(Object.values(Role));                      // every role the account may act as
```

## Ví dụ

```ts
import { Role, currentRole, switchRole } from '@utils/role';

test('a planner sees the SO grid', async ({ page }) => {
  await openAuthenticatedApp(page);
  const previous = await switchRole(page, Role.Planner);
  try {
    expect(await currentRole(page), 'the session is not acting as a planner').toBe(Role.Planner);
  } finally {
    await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);
  }
});
```

## Lỗi hay gặp

- **Gõ tay chuỗi** `'Planner'` → `switchRole` báo *Role "Planner" is not available. Offered: Super Role, Read Only Role, Planner Role*. Dùng `Role.Planner`.
- **Lưu `previous` dưới kiểu `Role`**: `switchRole` trả về `string` (tên vai trò đọc từ giao diện). Khai báo `const previous: string` hoặc để TypeScript tự suy ra.
- **Nghĩ enum liệt kê quyền của vai trò**: không — nó chỉ là **tên**. Vai trò được làm gì do server quyết định; kiểm tra điều đó bằng test.
