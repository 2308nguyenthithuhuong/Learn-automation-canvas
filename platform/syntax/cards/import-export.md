---
id: import-export
title: import / export / import type / export … from — chia code thành module
cat: A
summary: Mỗi file .ts là một module; export cho phép file khác dùng, import lấy vào; import type chỉ lấy kiểu; export … from chuyển tiếp từ module khác.
related: tsconfig-paths, ts-interface, error-instanceof, node-fs
---

## Là gì

Một bộ test lớn có hàng trăm file. Mỗi file `.ts` là một **module**: những gì khai báo bên trong nó là **riêng** của nó, trừ khi được **`export`** (xuất ra). File khác muốn dùng thì **`import`** (nhập vào).

| Câu lệnh | Làm gì |
|---|---|
| `export const X = ...` / `export function f()` | cho phép file khác dùng X, f |
| `import { X, f } from './module'` | lấy X, f từ module kia |
| `import { X as Y } from '...'` | lấy X nhưng đặt tên là Y trong file này |
| `import type { T } from '...'` | chỉ lấy **kiểu** T; dòng này **bị xóa** khi biên dịch, không kéo module kia vào lúc chạy |
| `export { X } from '...'` | **chuyển tiếp** (re-export): xuất lại X của module khác |
| `export type { T } from '...'` | chuyển tiếp một kiểu |
| `import fs from 'node:fs'` | lấy **export mặc định** (default export) của một module |

Chuyển tiếp giúp người dùng chỉ cần import **từ một chỗ** (ví dụ `@fixtures`), dù code thật nằm ở nhiều file.

**Vì sao không sao chép?** Bản sao của một hàm hay kiểu không tự cập nhật khi bản gốc đổi. Với **class** còn tệ hơn: hai bản `class SandboxError` là hai lớp khác nhau, nên [`error instanceof SandboxError`](#/syntax/error-instanceof) trả `false` với lỗi do module gốc ném ra. Luôn import từ nguồn gốc.

## Cú pháp

```ts
// kit/utils/money.ts
export const CURRENCY = 'EUR';
export function format(n: number): string { return `${n.toFixed(2)} ${CURRENCY}`; }
export interface Price { amount: number }

// a spec
import { CURRENCY, format } from '@utils/money';      // giá trị
import type { Price } from '@utils/money';           // chỉ kiểu
import { test, expect } from '@playwright/test';      // từ một package

// kit/index.ts — chuyển tiếp
export { SandboxError } from '@utils/sandbox';
export type { Order } from '@utils/sandbox';
```

Đường dẫn trong `from`:
- `'./money'`, `'../utils/money'`: **tương đối** so với file hiện tại (không cần đuôi `.ts`);
- `'@utils/money'`: **alias** khai báo trong [`tsconfig.json`](#/syntax/tsconfig-paths);
- `'@playwright/test'`, `'node:fs'`: tên **package** hoặc module có sẵn của Node.

## Ví dụ

(Import/export cần nhiều file nên không chạy được trong ô thử. Đây là một ví dụ ba file.)

```ts
// kit/utils/sandbox.ts
export class SandboxError extends Error {}
export type OrderStatus = 'Open' | 'Closed';
export interface Order { id: string; status: OrderStatus }
export function closeOrder(o: Order): Order {
  if (o.status === 'Closed') throw new SandboxError(`${o.id} is already closed`);
  return { ...o, status: 'Closed' };
}

// kit/fixtures.ts — một cửa duy nhất cho spec
export { closeOrder, SandboxError } from '@utils/sandbox';
export type { Order, OrderStatus } from '@utils/sandbox';

// tests/close.spec.ts
import { closeOrder, SandboxError } from '@fixtures';
import type { Order } from '@fixtures';

const order: Order = { id: 'SO-1', status: 'Closed' };
try {
  closeOrder(order);
} catch (error) {
  console.log(error instanceof SandboxError);   // true: cùng một class từ module gốc
}
```

## Lỗi hay gặp

- **Quên `export`**: `Module '"./money"' has no exported member 'format'` (TS2305). Thêm `export` ở khai báo.
- **Sai đường dẫn**: `Cannot find module '...'` (TS2307). Kiểm tra `./` hay `../`, chính tả, và alias trong `tsconfig.json`.
- **Import kiểu bằng `import` thường** khi dự án bật `verbatimModuleSyntax`: lỗi yêu cầu `import type`. Dùng `import type` cho mọi thứ chỉ là kiểu (interface, type).
- **Dùng `import type` cho thứ cần lúc chạy** (class, hàm, hằng): lỗi `cannot be used as a value because it was imported using 'import type'`.
- **Nhầm default và named export**: `import format from './money'` (không ngoặc nhọn) lấy export **mặc định**; nếu module chỉ có `export function format`, phải viết `import { format } from './money'`.
- **Sao chép kiểu/class sang file khác** thay vì import: bản sao trôi dần khỏi bản gốc.
