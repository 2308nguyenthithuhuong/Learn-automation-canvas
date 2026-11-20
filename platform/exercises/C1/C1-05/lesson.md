# C1-05 — `enum Role` và `patience(ms)`

Từ bài này bạn dùng bản `switchRole` có sẵn trong `@utils/role`. Nó làm đúng những gì bạn đã tự viết ở C1-04: chờ token mới, chờ app boot lại, trả về role cũ. Nếu role không có trong danh sách, nó báo lỗi kèm các role **đang được cung cấp**.

## [C] `enum Role`: tên role không gõ tay

```ts
export enum Role {
  Super = 'Super Role',
  ReadOnly = 'Read Only Role',
  Planner = 'Planner Role',
}
```

Ở A5 bạn đã gặp `enum`. `Role.Planner` **chính là** chuỗi `'Planner Role'`, nhưng:

- gõ sai (`Role.Planer`) là **TypeScript báo lỗi ngay**, không đợi tới lúc chạy;
- editor gợi ý được đủ các role hợp lệ;
- app đổi tên role thì chỉ cần sửa **một** chỗ.

## [C] `patience(ms)`: ngân sách cho một lần chờ dài

Trong `@env`:

```ts
export function patience(ms: number): number {
  return FAST ? Math.min(ms, 20_000) : ms;   // FAST = (E2E_FAST === '1')
}
```

Khi đang viết spec, bạn bật `E2E_FAST=1` để một lần chờ hỏng **fail sau 20 giây** thay vì sau 90 giây. Khi chạy thật thì ngân sách đầy đủ vẫn được giữ. Quy ước: **mọi** timeout dài do spec tự đặt đều bọc trong `patience(...)`:

```ts
await expect(grid.locator('canvas')).toBeVisible({ timeout: patience(30_000) });
```

(Trên nền tảng luyện tập không bật được `E2E_FAST`, nên ở đây `patience(30_000)` trả về đúng `30000`.)

## Đề bài

File có sẵn đổi role bằng chuỗi `'Planner'`. Chạy thử và đọc lỗi: `switchRole` liệt kê các role được cung cấp.

1. Đổi sang `switchRole(page, Role.Planner)`.
2. Đọc role hiện tại bằng [C] `currentRole(page)`, in ra `acting as <role>`, rồi kiểm tra nó bằng `Role.Planner`.
3. Chờ grid `SO` của dashboard mặc định vẽ xong, với timeout `patience(30_000)` thay cho số viết cứng.
4. Cuối test, đổi lại role cũ mà `switchRole` đã trả về.

## Kiểm tra ẩn

- Không còn tên role nào được gõ bằng chuỗi; không còn timeout dài viết cứng.
- Log có `acting as Planner Role`; app đã boot lại sau khi đổi role.
