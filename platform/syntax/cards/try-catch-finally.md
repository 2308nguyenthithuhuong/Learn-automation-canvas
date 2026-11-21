---
id: try-catch-finally
title: try / catch / finally — bắt lỗi và luôn dọn dẹp
cat: A
summary: try chạy code có thể lỗi; catch xử lý lỗi nếu có; finally LUÔN chạy (dù thành công, lỗi hay return) — chỗ để dọn dẹp, khôi phục.
related: throw-error, error-instanceof, await-pitfalls, async-await
---

## Là gì

Khi một dòng code [ném lỗi](#/syntax/throw-error), chương trình dừng ở đó. **`try / catch / finally`** cho bạn kiểm soát việc này:

- **`try { ... }`**: chạy code có thể lỗi.
- **`catch (error) { ... }`**: chỉ chạy **nếu** trong `try` có lỗi. Biến `error` chứa lỗi đó. Dùng để: thêm thông tin rồi ném lại, thử cách khác, ghi log.
- **`finally { ... }`**: **luôn luôn** chạy sau cùng: dù `try` thành công, dù có lỗi, dù có `return` bên trong. Dùng để **dọn dẹp**: khôi phục dữ liệu đã đổi, trả lại quyền, đóng file.

Với tester, `try / finally` (không cần `catch`) là mẫu quan trọng nhất: test đổi một cấu hình thì **phải** đổi lại, kể cả khi test fail giữa chừng. Nếu không, các test sau chạy trên dữ liệu bẩn.

Có `catch` hay không? Đừng bắt lỗi chỉ để "nuốt" nó: một lỗi bị nuốt làm test **xanh giả**. Không biết xử lý thế nào thì đừng `catch`, cứ để lỗi làm test fail.

## Cú pháp

```ts
try {
  // code có thể lỗi
} catch (error) {
  // xử lý: error có kiểu unknown
} finally {
  // luôn chạy
}

try { ... } finally { ... }        // không catch: lỗi vẫn bay ra, nhưng finally đã chạy
try { ... } catch { ... }          // không cần biến lỗi
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Thứ tự chạy khi thành công và khi lỗi:

```ts try
function run(shouldFail: boolean) {
  try {
    console.log('  try: start');
    if (shouldFail) throw new Error('something broke');
    console.log('  try: end');
  } catch (error) {
    console.log('  catch:', (error as Error).message);
  } finally {
    console.log('  finally: always');
  }
}
console.log('success case:'); run(false);
console.log('failure case:'); run(true);
```

`try / finally`: luôn khôi phục, kể cả khi bước giữa bị lỗi:

```ts try
const settings = { language: 'EN' };

async function withLanguage(lang: string, body: () => Promise<void>) {
  const original = settings.language;
  settings.language = lang;
  try {
    await body();
  } finally {
    settings.language = original;          // chạy dù body lỗi
    console.log('restored to', settings.language);
  }
}

try {
  await withLanguage('DE', async () => {
    console.log('testing with', settings.language);
    throw new Error('assertion failed');
  });
} catch (e) {
  console.log('test failed:', (e as Error).message);
}
console.log('final language:', settings.language);   // EN
```

`finally` chạy cả khi có `return`:

```ts try
function readValue(): string {
  try {
    return 'value from try';
  } finally {
    console.log('finally runs before the function really returns');
  }
}
console.log(readValue());
```

Bắt lỗi, thêm ngữ cảnh, ném lại:

```ts try
function parseRow(line: string) {
  return JSON.parse(line);
}
const lines = ['{"id":"SO-1"}', '{broken'];
for (const [i, line] of lines.entries()) {
  try {
    console.log(parseRow(line));
  } catch (error) {
    const wrapped = new Error(`Line ${i + 1} is not valid JSON: ${line}`, { cause: error });
    console.log(wrapped.message);   // trong test thật: throw wrapped;
  }
}
```

## Lỗi hay gặp

- **`catch` trống** (`catch {}`) hoặc chỉ `console.log` rồi bỏ qua: lỗi biến mất, test xanh giả. Hoặc xử lý thật, hoặc ném lại.
- **Dọn dẹp ở cuối `try` thay vì trong `finally`**: khi có lỗi, dòng dọn dẹp không bao giờ chạy.
- **`return` bên trong `finally`**: nó **ghi đè** kết quả và cả lỗi của `try`; lỗi biến mất. Đừng `return` trong `finally`.
- **Quên `await` trong `try`**: `try { return promise; }` không bắt được lỗi của promise; viết `return await promise`. Xem [lỗi với await](#/syntax/await-pitfalls).
- **Đọc `error.message` trực tiếp**: trong TypeScript, `error` có kiểu `unknown`. Kiểm tra bằng [`instanceof Error`](#/syntax/error-instanceof) hoặc ép kiểu `(error as Error).message`.
- **Biến khai báo trong `try` không dùng được trong `finally`/bên ngoài**: khai báo bằng `let` ở phía trên `try`.
