# A5-09 — `import` / `export` / `import type` qua path alias

Một bộ test lớn chia code thành nhiều **module** (mỗi file `.ts` là một module). Thứ gì `export` thì file khác `import` được.

[A] **`export` / `import`**

```ts
// kit/utils/money.ts
export const CURRENCY = 'EUR';
export function format(n: number): string { ... }

// a spec
import { CURRENCY, format } from '@utils/money';
```

[A] **`import type`** — chỉ lấy **kiểu**. Dòng này bị xóa hẳn khi biên dịch, nên không kéo module kia vào lúc chạy, và người đọc biết ngay đó chỉ là kiểu:

```ts
import type { Order, OrderStatus } from '@utils/sandbox';
```

[A] **Re-export** — chuyển tiếp thứ của module khác, để người dùng chỉ cần import từ một chỗ:

```ts
export { SandboxError } from '@utils/sandbox';
export type { Order } from '@utils/sandbox';
```

## Path alias

`@utils/sandbox` không phải một thư mục tên `@utils`. Đó là **alias** khai báo trong `tsconfig.json` của bộ công cụ:

```json
"paths": {
  "@utils/*": ["./kit/utils/*"],
  "@fixtures": ["./kit/fixtures.ts"]
}
```

Nhờ alias, dù file của bạn nằm sâu bao nhiêu, đường dẫn vẫn là `@utils/sandbox` — không có chuỗi `../../../kit/utils/sandbox` dễ gãy khi di chuyển file. Trong một project thật, muốn có alias mới (ví dụ `@lib/*` cho thư mục `lib/`) chỉ cần thêm một dòng vào `paths`.

## Vì sao không sao chép?

Sao chép một kiểu hay một class sang file khác trông vô hại, nhưng bản sao **không tự cập nhật**. Tệ hơn với class: hai bản `class SandboxError` là **hai class khác nhau**, nên `error instanceof SandboxError` trả `false` với lỗi do module gốc ném ra.

## Đề bài

`work.ts` đang có bản sao của `OrderStatus` (đã lỗi thời) và của `SandboxError`, và import `createSandbox` bằng đường dẫn tương đối. Sửa lại để:

1. `createSandbox` được import qua alias `@utils/sandbox`.
2. Các kiểu (`Sandbox`, `SandboxOptions`, `OrderStatus`) được import bằng `import type`.
3. `work.ts` **re-export** `SandboxError` và kiểu `OrderStatus` gốc (`export { ... } from`, `export type { ... } from`) — xóa hai bản sao.
4. Các hàm `quickApi`, `statusOf`, `isFailure` giữ nguyên hành vi.

Trong nền tảng này bạn chỉ sửa được `work.ts`, nên bài dùng alias có sẵn `@utils/*` thay vì tự thêm alias mới vào `tsconfig.json`.

## Kiểm tra ẩn

- `SandboxError` của `work.ts` phải **chính là** class gốc; `OrderStatus` phải trùng khớp kiểu gốc.
- Luật: import qua alias, không dùng `./` hay `../`; có `import type`; có re-export.
