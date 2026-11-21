---
id: promise-race
title: Promise.race([...]) — lấy kết quả của cái xong trước; thêm timeout
cat: A
summary: Trả về kết quả (hoặc lỗi) của Promise nào xong đầu tiên; dùng để xem màn hình nào hiện ra trước, hoặc đặt hạn chót bằng một Promise reject sau ms.
related: promise, promise-all, set-timeout, as-const, async-await
---

## Là gì

**`Promise.race([p1, p2, ...])`** cho các Promise "chạy đua": nó **xong theo cái nào xong trước**, dù cái đó thành công hay lỗi. Các Promise còn lại vẫn chạy tiếp, nhưng kết quả của chúng bị bỏ qua.

Hai cách dùng trong test:

1. **Chờ một trong nhiều khả năng**: trang đăng nhập có thể hiện kiểu A hoặc kiểu B. Chờ lần lượt thì hỏng (chờ A mà B hiện ra thì chờ mãi). Cho hai lần chờ chạy đua, và gắn **nhãn** cho mỗi bên bằng `.then(() => 'A')` để biết bên nào thắng.
2. **Đặt hạn chót** (timeout): thêm vào cuộc đua một Promise **reject sau `ms`**. Việc chính không xong kịp thì race reject với một lỗi rõ ràng.

## Cú pháp

```ts
const winner = await Promise.race([
  chờA().then(() => 'A' as const),
  chờB().then(() => 'B' as const),
]);

const timeout = new Promise<never>((_, reject) =>
  setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms));
const result = await Promise.race([việcChính(), timeout]);
```

`Promise<never>`: Promise này không bao giờ cho ra giá trị, chỉ có thể lỗi. `as const` giữ đúng kiểu chữ `'A'` thay vì `string` (xem [as const](#/syntax/as-const)).

## Ví dụ — sửa và bấm ▶ Thử ngay

Form nào hiện ra trước? (API giả: form được chọn hiện sau 80 ms, form kia không bao giờ hiện.)

```ts try
type LoginForm = 'username-first' | 'classic';
function fakeApi(actual: LoginForm) {
  return {
    waitForLoginForm(form: LoginForm): Promise<void> {
      return form === actual
        ? new Promise((r) => setTimeout(r, 80))
        : new Promise(() => {});              // không bao giờ xong
    },
  };
}

async function detectLoginForm(api: ReturnType<typeof fakeApi>): Promise<LoginForm> {
  return Promise.race([
    api.waitForLoginForm('username-first').then(() => 'username-first' as const),
    api.waitForLoginForm('classic').then(() => 'classic' as const),
  ]);
}

console.log(await detectLoginForm(fakeApi('classic')));          // classic
console.log(await detectLoginForm(fakeApi('username-first')));   // username-first
```

Thêm hạn chót:

```ts try
function withTimeout<T>(work: Promise<T>, ms: number, what: string): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`${what}: no result after ${ms} ms`)), ms));
  return Promise.race([work, timeout]);
}

const after = (ms: number, v: string) => new Promise<string>((r) => setTimeout(() => r(v), ms));

console.log(await withTimeout(after(30, 'fast result'), 200, 'fast task'));
try {
  await withTimeout(after(1000, 'too late'), 100, 'slow task');
} catch (e) {
  console.log((e as Error).message);   // slow task: no result after 100 ms
}
```

Race lấy cả **lỗi** nếu lỗi đến trước:

```ts try
const failFast = new Promise<string>((_, reject) => setTimeout(() => reject(new Error('failed first')), 10));
const okSlow = new Promise<string>((r) => setTimeout(() => r('ok'), 100));
try {
  await Promise.race([okSlow, failFast]);
} catch (e) {
  console.log((e as Error).message);   // failed first
}
```

## Lỗi hay gặp

- **Quên gắn nhãn**: `Promise.race([waitA(), waitB()])` mà cả hai cho ra `undefined` thì bạn không biết bên nào thắng. Thêm `.then(() => 'A')`.
- **Timeout mà không có thông điệp tốt**: ghi rõ đang chờ gì và bao lâu.
- **Mảng rỗng**: `Promise.race([])` không bao giờ xong.
- **Nghĩ rằng race hủy các Promise thua**: chúng vẫn chạy (ví dụ hẹn giờ của timeout vẫn đếm). Khi cần, hủy hẹn giờ bằng `clearTimeout` trong `finally`.
- **Nhầm với `Promise.all`**: `all` chờ **tất cả**, `race` lấy **cái đầu tiên**. Muốn "cái đầu tiên **thành công**" (bỏ qua lỗi): `Promise.any`.
