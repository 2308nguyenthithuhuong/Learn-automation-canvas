# B7-07 — Tổng hợp: một login setup mini tự làm mới session

Bài cuối module ghép mọi thứ của B7 thành phần thân của một `login.setup.ts` thật:

1. Có file session đã lưu **và** nó còn dùng được → **dùng lại**, không đăng nhập.
2. Không có, sắp hết hạn, hoặc server không còn nhận token → **đăng nhập**, rồi lưu **cả** storageState **lẫn** sessionStorage.
3. Mỗi test mở app từ session đó: `browser.newContext({ storageState })` cộng init script ghi lại sessionStorage.

## Trong một bộ test thật

```ts
// playwright.config.ts (a real suite; not editable here)
projects: [
  { name: 'setup', testMatch: /login\.setup\.ts/ },
  { name: 'chromium', dependencies: ['setup'], use: { storageState: '.auth/practice.json' } },
],
```

`login.setup.ts` chạy một lần trước mọi test, ghi `.auth/practice.json` (và một file sessionStorage). Mỗi test của `chromium` bắt đầu từ file đó.

> **Điều chỉnh cho nền tảng:** config không sửa được, nên:
> - project `setup` + `dependencies` → test đầu tiên trong `test.describe.serial` (B6-09);
> - `use: { storageState }` của project → `browser.newContext({ storageState })` do chính test tạo;
> - `.auth/` → một file cố định trong `os.tmpdir()`.
>
> Logic của `ensureSession` thì giữ nguyên như bản thật.

## Khái niệm mới

- [B] `browser.newContext({ storageState })` nhận thẳng **object** storageState (không cần file). Context tự tạo thì tự đóng (`context.close()`).
- [B] Fixture `request` là một API client dùng chung `baseURL`: `await request.get('/api/profile', { headers: { Authorization: 'Bearer …' } })`. Hỏi server "token này còn dùng được không" mà không cần mở trình duyệt.
- Vì sao kiểm tra bằng API, không chỉ bằng đồng hồ: server có thể đã quên token dù `expiresAt` nói còn hạn. Trên nền tảng này, **mỗi lần chạy** server tạo backend mới, nên file của lần chạy trước còn "hạn" theo đồng hồ nhưng token đã vô hiệu. Setup của bạn phải nhận ra điều đó.

## Đề bài

Ở bài này session chỉ sống **10 giây**, và token chỉ nằm trong sessionStorage (như B7-03).

1. TODO 1 `isStillValid`: `false` nếu còn dưới 3 giây; nếu không, gọi `GET /api/profile` kèm `Authorization: Bearer <token>` và trả về `response.ok()`.
2. TODO 2 trong `ensureSession`: lưu mọi mục sessionStorage, lấy `expiresAt` từ `mini-ops.expiresAt`.
3. TODO 3 `openSignedIn`: init script ghi lại sessionStorage (B7-04).
4. Không sửa ba test:
   - setup: đăng nhập (hoặc dùng lại);
   - test 2: `ensureSession` phải **dùng lại** session vừa lưu, và app mở thẳng Workspace;
   - test 3: chờ session hết hạn (bằng `expect.poll`, không ngủ cố định), thấy app **từ chối** session cũ, rồi `ensureSession` phải **tự đăng nhập lại**.

Bài cuối module: phải pass **2 lần liên tiếp**. Lần thứ hai bắt đầu với file của lần thứ nhất, mà token trong đó server không còn nhận.

## Kiểm tra ẩn

- 3 test chạy; đúng **2** lần đăng nhập (đầu tiên và sau khi hết hạn).
- App đã từ chối session hết hạn; mọi lần dùng session còn hạn đều vào được Workspace.
- Output có `setup: reusing the saved session`.
