---
id: pw-test-use
title: test.use({...}) — đổi tuỳ chọn cho một file hoặc một nhóm test
cat: B
summary: test.use ghi đè các tuỳ chọn trong use của config (trace, storageState, viewport, deviceScaleFactor…) cho mọi test của file hoặc describe chứa nó.
related: pw-config, pw-screenshot-trace, pw-storage-state, pw-describe, pw-bounding-box
---

## Là gì

Config đặt tuỳ chọn cho **mọi** test (xem [pw-config](#/syntax/pw-config)). Đôi khi một file cần khác đi: ghi trace cho mọi test kể cả khi pass, bắt đầu với một session đã đăng nhập, hay dùng một tỉ lệ điểm ảnh khác. **`test.use({...})`** làm đúng việc đó, chỉ trong phạm vi nơi bạn đặt nó:

- đặt ở cấp file → áp cho mọi test của file;
- đặt trong `test.describe` → chỉ áp cho nhóm đó.

Các khoá (key) hay dùng:

| Khoá | Ý nghĩa |
|---|---|
| `trace: 'on' \| 'off' \| 'retain-on-failure' \| 'on-first-retry'` | ghi trace (xem [pw-screenshot-trace](#/syntax/pw-screenshot-trace)) |
| `screenshot: 'on' \| 'only-on-failure' \| 'off'` | chụp ảnh cuối test |
| `storageState: 'path.json'` | bắt đầu với cookie + localStorage đã lưu (xem [pw-storage-state](#/syntax/pw-storage-state)) |
| `viewport: { width, height }` | kích thước cửa sổ |
| `deviceScaleFactor: 2` | mỗi "pixel CSS" = 2 pixel thật (màn hình độ nét cao) |
| `locale`, `timezoneId` | ngôn ngữ, múi giờ của trình duyệt |
| `actionTimeout`, `navigationTimeout`, `baseURL` | như trong config |

## Cú pháp

```ts
test.use({ trace: 'on' });                     // cấp file

test.describe('signed in', () => {
  test.use({ storageState: '.auth/user.json' });   // chỉ nhóm này
  test('...', async ({ page }) => { ... });
});
```

## Ví dụ

```ts
// Giữ trace cho mọi test của file, pass hay fail.
test.use({ trace: 'on' });

test('the daily report finishes', async ({ page }) => { ... });
```

```ts
// Mặc định project: chỉ giữ trace khi test fail (rẻ hơn 'on').
test.use({ trace: 'retain-on-failure' });
```

```ts
// Màn hình độ nét cao: vẽ canvas với tỉ lệ 2.
test.use({ deviceScaleFactor: 2 });

test('click a grid row on a high-density screen', async ({ page }) => {
  const box = await page.locator('canvas').boundingBox();
  // page.mouse dùng toạ độ CSS, KHÔNG nhân deviceScaleFactor
  await page.mouse.click(box!.x + 40, box!.y + 15 + 2 * 25);
});
```

`deviceScaleFactor` chỉ ảnh hưởng tới số pixel **thật** (ví dụ khi đọc ảnh canvas bằng `getImageData`), còn toạ độ chuột vẫn tính theo pixel CSS:

```ts try
const cssWidth = 400;               // canvas rộng 400 px CSS
for (const dsf of [1, 2]) {
  console.log(`dsf ${dsf}: canvas.width = ${cssWidth * dsf} real pixels, mouse x range 0..${cssWidth}`);
}
```

## Lỗi hay gặp

- **Gọi `test.use` bên trong thân test** → lỗi. Nó chỉ đặt ở cấp file hoặc trong describe.
- **Viết `test.use({ trace: true })`**: `trace` nhận chuỗi (`'on'`, `'retain-on-failure'`…), không nhận `true`.
- **Nghĩ `test.use` chỉ áp cho các test viết bên dưới nó**: nó áp cho **cả** phạm vi (file/describe), bất kể vị trí.
- **Đặt `storageState` cho file mà test đầu tiên là test đăng nhập tạo ra file đó**: file chưa tồn tại lúc context được tạo. Đặt `test.use({ storageState })` trong một describe con, chạy sau test đăng nhập (describe.serial).
