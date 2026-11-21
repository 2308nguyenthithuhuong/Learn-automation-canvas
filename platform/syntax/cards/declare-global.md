---
id: declare-global
title: declare global { interface Window { ... } } — khai báo thêm cho kiểu có sẵn
cat: A
summary: Báo cho TypeScript biết một biến toàn cục mà trang web tự thêm vào (như window.APP_CONFIG) có tồn tại và có kiểu gì, bằng cách bổ sung vào interface Window.
related: ts-interface, ts-optional-property, ts-type-guard, import-export
---

## Là gì

Nhiều ứng dụng web đặt dữ liệu lên một **biến toàn cục** (global variable), tức là một thuộc tính của đối tượng `window` trong trình duyệt, ví dụ cấu hình `window.APP_CONFIG` được nạp sau khi đăng nhập. Test muốn đọc nó (trong `page.evaluate` hoặc `page.waitForFunction`).

Nhưng TypeScript chỉ biết những gì có trong định nghĩa chuẩn của `Window`. Viết `window.APP_CONFIG` → lỗi `Property 'APP_CONFIG' does not exist on type 'Window & typeof globalThis'` (TS2339).

Cách sửa đúng: **khai báo bổ sung** cho interface `Window`. Vì [interface](#/syntax/ts-interface) cùng tên được **gộp lại** (declaration merging), khai báo thêm `interface Window { APP_CONFIG?: AppConfig }` sẽ cộng thuộc tính đó vào `Window` có sẵn. Bọc trong **`declare global { ... }`** khi file của bạn là một module (có `import`/`export`), để khai báo áp dụng cho phạm vi toàn cục thay vì chỉ trong file.

- `declare` nghĩa là "chỉ khai báo kiểu, không tạo code". Dòng này biến mất khi biên dịch.
- Đánh dấu thuộc tính là **optional** (`?`) nếu lúc đầu nó chưa có: chính là trường hợp "app đặt cấu hình *sau* khi giao diện hiện ra", và TypeScript sẽ nhắc bạn xử lý lúc nó còn `undefined`.

## Cú pháp

```ts
interface AppConfig {
  user: string;
  apiBase: string;
}

declare global {
  interface Window {
    APP_CONFIG?: AppConfig;
  }
}

export {};   // nếu file chưa có import/export nào: biến nó thành module để declare global hợp lệ
```

## Ví dụ

(Code chạy trong trang thông qua Playwright, không chạy được trong ô thử.)

```ts
import { test, expect } from '@playwright/test';

interface AppConfig { user: string; apiBase: string }
declare global {
  interface Window { APP_CONFIG?: AppConfig }
}

test('reads the app config once it is ready', async ({ page }) => {
  await page.goto('/');
  // Chờ cấu hình có mặt VÀ app-root đã có nội dung
  await page.waitForFunction(
    () => window.APP_CONFIG !== undefined && (document.querySelector('app-root')?.childElementCount ?? 0) > 0,
    undefined,
    { timeout: 10_000 },
  );
  const config = await page.evaluate(() => window.APP_CONFIG);   // kiểu: AppConfig | undefined
  expect(config?.user).toBe('learner');
});
```

Phần logic thuần (kiểm tra cấu hình đã sẵn sàng) thử được, với một object giả đóng vai `window`:

```ts try
interface AppConfig { user: string; apiBase: string }
const fakeWindow: { APP_CONFIG?: AppConfig } = {};

const isReady = () => fakeWindow.APP_CONFIG !== undefined;
console.log('before:', isReady(), fakeWindow.APP_CONFIG?.user);   // false undefined

fakeWindow.APP_CONFIG = { user: 'learner', apiBase: '/api' };
console.log('after:', isReady(), fakeWindow.APP_CONFIG?.user);    // true learner
```

## Lỗi hay gặp

- **Ép kiểu khắp nơi**: `(window as any).APP_CONFIG` làm hết lỗi nhưng mất kiểm tra. Khai báo một lần bằng `declare global`.
- **Khai báo thuộc tính là bắt buộc** (`APP_CONFIG: AppConfig`) trong khi lúc đầu nó chưa có: TypeScript tin rằng nó luôn tồn tại, bạn đọc phải `undefined` mà không được cảnh báo. Dùng `?`.
- **`declare global` trong file không phải module**: lỗi `Augmentations for the global scope can only be directly nested in external modules`. Thêm một `import`/`export`, hoặc `export {}`.
- **Viết `declare global { Window { ... } }`** (thiếu chữ `interface`): lỗi cú pháp.
- **Nghĩ rằng khai báo tạo ra giá trị**: `declare` chỉ là kiểu; trang web vẫn phải tự đặt `window.APP_CONFIG` lúc chạy.
