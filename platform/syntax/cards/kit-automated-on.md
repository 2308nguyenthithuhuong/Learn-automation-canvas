---
id: kit-automated-on
title: automatedOn(...environments) — spec này chạy được ở môi trường nào
cat: C
summary: Khai báo ở đầu file danh sách môi trường mà spec được tự động hoá; chạy ở môi trường khác thì cả file fail ngay từ đầu với thông báo rõ ràng.
related: conv-automated-on, kit-env-patience, kit-fixtures, pw-hooks, rest-parameter, array-includes, throw-error
---

## Là gì

Một bộ test doanh nghiệp thường chạy trên nhiều **môi trường** (environment): máy dev, môi trường test, môi trường trước khi phát hành… Dữ liệu và cấu hình mỗi nơi khác nhau, nên một spec viết cho môi trường test có thể **fail vô nghĩa** ở nơi khác.

**`automatedOn('practice-test')`** là một dòng ở đầu file nói: "spec này chỉ được tự động hoá cho môi trường `practice-test`". Nếu biến môi trường `E2E_ENV` chỉ nơi khác, **mọi test trong file fail trước khi chạy**, với thông báo nói rõ vì sao — thay vì 20 lỗi khó hiểu ở giữa chừng.

Trên nền tảng luyện tập chỉ có một môi trường: `practice-test`.

## Cú pháp

```ts
import { automatedOn } from '@fixtures';

automatedOn(...environments: string[]): void

automatedOn('practice-test');                    // top level of the file, NOT inside a test
automatedOn('practice-test', 'staging');         // several environments
```

## Bên trong — từng bước

1. `...environments` là **tham số rest** ([rest parameter](#/syntax/rest-parameter)): gom mọi đối số thành một mảng.
2. Hàm gọi `test.beforeAll(() => { ... })` ([hooks](#/syntax/pw-hooks)) — đăng ký một việc chạy **một lần trước mọi test của file**.
3. Trong hook: so `environments.includes(ENVIRONMENT)` ([includes](#/syntax/array-includes)). `ENVIRONMENT` đến từ `@env` (`process.env.E2E_ENV`, mặc định `practice-test`, viết thường).
4. Không có trong danh sách → `throw new Error('This spec is automated for … only, but E2E_ENV=…')`. Lỗi trong `beforeAll` làm mọi test của file fail với đúng thông báo này.

```ts
export function automatedOn(...environments: string[]): void {
  test.beforeAll(() => {
    if (!environments.includes(ENVIRONMENT)) {
      throw new Error(`This spec is automated for ${environments.join(' and ')} only, but E2E_ENV=${ENVIRONMENT}.`);
    }
  });
}
```

Thông báo trông như thế nào:

```ts try
const ENVIRONMENT = 'staging';
function check(...environments: string[]): string {
  return environments.includes(ENVIRONMENT)
    ? 'ok'
    : `This spec is automated for ${environments.join(' and ')} only, but E2E_ENV=${ENVIRONMENT}.`;
}
console.log(check('practice-test'));
console.log(check('practice-test', 'staging'));
```

## Ví dụ

```ts
import { automatedOn, expect, test } from '@fixtures';
import { ENVIRONMENT } from '@env';
import { openAuthenticatedApp, readAppConfig } from '@utils/app';

automatedOn('practice-test');

test('the app reports the environment the spec targets', async ({ page }) => {
  await openAuthenticatedApp(page);
  const config = await readAppConfig(page);
  expect(config.environment, 'the app runs in another environment than the spec targets').toBe(ENVIRONMENT);
});
```

## Bẫy nó chặn giúp bạn

- **Chạy nhầm môi trường**: thay vì hàng loạt lỗi "không tìm thấy đơn hàng" (dữ liệu khác), bạn nhận một câu duy nhất nói đúng nguyên nhân.
- **Spec "mồ côi"**: người đọc biết ngay spec đã được kiểm chứng ở đâu.

## Lỗi hay gặp

- **Gọi bên trong `test(...)`**: `test.beforeAll` không được gọi trong một test → Playwright báo lỗi. Đặt ở **cấp cao nhất** của file, ngay sau các dòng import.
- **Sai chính tả tên môi trường** (`'practice_test'`) → mọi test fail. Tên là `practice-test`.
- **Nghĩ nó là `test.skip`**: không — nó làm test **fail**, không bỏ qua. Chạy sai môi trường là một lỗi cần thấy, không phải điều im lặng bỏ qua.
