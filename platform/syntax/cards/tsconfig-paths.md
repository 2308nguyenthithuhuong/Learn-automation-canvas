---
id: tsconfig-paths
title: paths trong tsconfig.json — alias @utils/* thay cho ../../../
cat: A
summary: Mục compilerOptions.paths trong tsconfig.json khai báo các alias đường dẫn như @utils/* để import ngắn gọn và không gãy khi di chuyển file.
related: import-export, tsc-errors, json
---

## Là gì

**`tsconfig.json`** là file cấu hình của TypeScript cho một dự án: phiên bản JavaScript đích, mức độ nghiêm ngặt (`strict`), thư mục nào được biên dịch… Nó viết bằng [JSON](#/syntax/json).

Mục **`paths`** (trong `compilerOptions`) khai báo **alias** (bí danh) cho đường dẫn import. Thay vì

```ts
import { seed } from '../../../kit/utils/seed';
```

bạn viết

```ts
import { seed } from '@utils/seed';
```

`@utils/seed` **không** phải một thư mục tên `@utils`. Đó là một tên tắt được ánh xạ tới `./kit/utils/seed`. Lợi ích:
- đường dẫn **giống nhau** dù file của bạn nằm sâu bao nhiêu;
- **di chuyển** một spec sang thư mục khác không làm gãy import;
- đọc là biết ngay nguồn: `@utils/...` là tiện ích, `@fixtures` là fixture.

Dấu `*` là **ký tự đại diện**: `@utils/*` khớp `@utils/seed`, `@utils/money`… và phần khớp với `*` được thay vào vị trí `*` bên phải.

## Cú pháp

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "strict": true,
    "paths": {
      "@utils/*": ["./kit/utils/*"],
      "@fixtures": ["./kit/fixtures.ts"]
    }
  }
}
```

- Khóa (bên trái) là **alias**, giá trị (bên phải) là **mảng** các đường dẫn thật, tính từ `baseUrl` (hoặc từ thư mục của `tsconfig.json`).
- Alias có `/*` thì đường dẫn thật cũng có `/*`.
- Alias không có `*` (`@fixtures`) trỏ tới đúng **một** file.

## Ví dụ

(Cấu hình dự án không chạy được trong ô thử. Đây là cách thêm một alias mới cho thư mục `lib/`.)

```json
"paths": {
  "@utils/*": ["./kit/utils/*"],
  "@fixtures": ["./kit/fixtures.ts"],
  "@lib/*": ["./lib/*"]
}
```

```ts
// lib/dates.ts
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

// tests/a/b/c/report.spec.ts — không cần ../../../../lib/dates
import { isoDate } from '@lib/dates';
```

Ánh xạ `*` từng bước:

```
import '@utils/seed'        alias "@utils/*"  → * = "seed"
                            đích  "./kit/utils/*" → "./kit/utils/seed"  → tìm seed.ts
```

Mô phỏng cách TypeScript dò alias, để thấy rõ vai trò của `*` (đây chỉ là minh họa, không phải code thật của trình biên dịch):

```ts try
const paths: Record<string, string[]> = {
  '@utils/*': ['./kit/utils/*'],
  '@fixtures': ['./kit/fixtures.ts'],
};

function resolveAlias(spec: string): string | undefined {
  for (const [alias, [target]] of Object.entries(paths)) {
    if (!alias.includes('*')) {
      if (spec === alias) return target;           // alias khớp đúng nguyên văn
      continue;
    }
    const prefix = alias.slice(0, alias.indexOf('*'));   // '@utils/'
    if (spec.startsWith(prefix)) {
      const star = spec.slice(prefix.length);            // phần khớp với *
      return target.replace('*', star);
    }
  }
  return undefined;                                      // không phải alias
}

console.log(resolveAlias('@utils/seed'));     // ./kit/utils/seed
console.log(resolveAlias('@utils/money'));    // ./kit/utils/money
console.log(resolveAlias('@fixtures'));       // ./kit/fixtures.ts
console.log(resolveAlias('@lib/dates'));      // undefined: chưa khai báo alias này
```

## Lỗi hay gặp

- **Thiếu `/*` ở một bên**: `"@utils/*": ["./kit/utils"]` → mọi `@utils/x` đều trỏ vào cùng một chỗ sai. Hai bên phải cùng có (hoặc cùng không có) `*`.
- **Giá trị không phải mảng**: `"@utils/*": "./kit/utils/*"` sai; phải là `["./kit/utils/*"]`.
- **JSON không hợp lệ**: dấu phẩy thừa ở phần tử cuối, dùng nháy đơn, hoặc ghi chú `//` trong một file JSON thuần làm công cụ khác đọc lỗi. (`tsconfig.json` cho phép ghi chú, nhưng nhiều công cụ thì không.)
- **Alias chỉ có ở TypeScript**: `paths` dạy `tsc` và trình soạn thảo cách tìm file. Công cụ chạy code (trình chạy test, bundler) cũng phải hiểu alias; Playwright đọc `paths` từ `tsconfig.json`, các công cụ khác có thể cần cấu hình riêng.
- **`Cannot find module '@utils/x'`** (TS2307): kiểm tra chính tả alias, đường dẫn đích có tồn tại, và file nằm trong phạm vi `include` của `tsconfig.json`.
