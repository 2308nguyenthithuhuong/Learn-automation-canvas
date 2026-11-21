---
id: error-instanceof
title: error instanceof Error / (error as Error).message — đọc lỗi đã bắt được
cat: A
summary: Trong catch, lỗi có kiểu unknown; kiểm tra bằng instanceof Error (hoặc một lớp lỗi riêng) trước khi đọc .message, hoặc ép kiểu bằng as Error.
related: try-catch-finally, throw-error, ts-narrowing, ts-any-unknown, import-export
---

## Là gì

Trong `catch (error)`, JavaScript cho phép ném **bất cứ thứ gì** (một chuỗi, một số, một object…), nên TypeScript đặt kiểu của `error` là **`unknown`** ("chưa biết"). Bạn không được đọc `error.message` ngay; TypeScript báo `'error' is of type 'unknown'` (TS18046).

Hai cách xử lý:

1. **Kiểm tra**: `error instanceof Error` hỏi "đây có phải một lỗi được tạo bằng `new Error` (hoặc lớp con của nó) không?". Trong nhánh `if` đó, TypeScript biết `error` là `Error` và cho đọc `.message`. Đây là [thu hẹp kiểu](#/syntax/ts-narrowing).
2. **Ép kiểu** `(error as Error).message`: nói với TypeScript "tôi chắc chắn đây là Error". Ngắn, dùng được khi bạn **biết** code trong `try` chỉ ném `Error`. Nếu sai, lúc chạy bạn nhận `undefined`.

`instanceof` cũng phân biệt **loại lỗi**: một thư viện có thể định nghĩa `class TimeoutError extends Error`. `error instanceof TimeoutError` cho phép xử lý riêng lỗi hết giờ và ném lại các lỗi khác.

## Cú pháp

```ts
try { ... } catch (error) {
  if (error instanceof Error) {
    error.message;            // được phép
  }
  const msg = error instanceof Error ? error.message : String(error);
  (error as Error).message;   // ép kiểu: chỉ khi chắc chắn
}

class SandboxError extends Error {}         // lớp lỗi riêng
if (error instanceof SandboxError) { ... }
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
function describe(error: unknown): string {
  if (error instanceof Error) return `Error: ${error.message}`;
  return `Not an Error object: ${String(error)}`;
}

try { throw new Error('row not found'); } catch (e) { console.log(describe(e)); }
try { throw 'just a string'; } catch (e) { console.log(describe(e)); }
try { JSON.parse('{bad'); } catch (e) { console.log(describe(e)); }   // SyntaxError cũng là Error
```

Lớp lỗi riêng: xử lý loại lỗi này, ném lại loại khác:

```ts try
class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TimeoutError';
  }
}

function step(kind: 'timeout' | 'other') {
  if (kind === 'timeout') throw new TimeoutError('grid did not load in 5 s');
  throw new Error('unexpected value');
}

for (const kind of ['timeout', 'other'] as const) {
  try {
    step(kind);
  } catch (error) {
    if (error instanceof TimeoutError) {
      console.log('retry later:', error.message);
    } else if (error instanceof Error) {
      console.log('real failure:', error.name, error.message);   // trong test thật: throw error;
    }
  }
}
```

Ép kiểu nhanh với `as Error`:

```ts try
try {
  throw new Error('quick');
} catch (error) {
  console.log((error as Error).message);   // quick
}
```

## Lỗi hay gặp

- **Đọc `error.message` khi `error` là `unknown`**: lỗi biên dịch TS18046. Kiểm tra `instanceof Error` hoặc ép kiểu.
- **Ép kiểu `as Error` khi thứ bị ném có thể là chuỗi**: `.message` ra `undefined`. Khi không chắc, dùng `error instanceof Error ? error.message : String(error)`.
- **Sao chép một lớp lỗi sang file khác**: hai bản `class SandboxError` là **hai lớp khác nhau**, nên `instanceof` trả `false` với lỗi do bản gốc ném ra. Luôn [`import`](#/syntax/import-export) lớp lỗi từ module gốc.
- **Viết `error instanceof 'Error'`** (có nháy) hoặc `typeof error === 'Error'`: sai. `instanceof` dùng với **tên lớp** không nháy; `typeof` của lỗi là `'object'`.
- **Bắt lỗi loại khác rồi nuốt mất**: sau khi xử lý loại lỗi mình biết, nhớ **ném lại** các loại còn lại.
