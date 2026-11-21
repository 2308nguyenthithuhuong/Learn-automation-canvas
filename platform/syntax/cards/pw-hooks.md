---
id: pw-hooks
title: beforeAll / beforeEach / afterEach / afterAll — chạy code trước và sau test
cat: B
summary: Hook là hàm Playwright tự gọi trước/sau mỗi test (Each) hoặc một lần cho cả file/nhóm (All), để chuẩn bị và dọn dẹp.
related: pw-test, pw-describe, pw-fixtures, pw-browser-context, pw-test-info
---

## Là gì

Nhiều test cần cùng một bước chuẩn bị ("mở trang chủ", "tạo một ghi chú"). Thay vì chép lại trong mọi test, bạn đặt nó vào một **hook** (móc): một hàm mà Playwright **tự gọi** vào đúng lúc.

| Hook | Chạy khi nào | Fixture nhận được |
|---|---|---|
| `test.beforeAll` | **một lần**, trước test đầu tiên của file/nhóm | chỉ fixture cấp worker: `browser`, … (không có `page`) |
| `test.beforeEach` | trước **mỗi** test | như test: `page`, `context`, `request`… |
| `test.afterEach` | sau **mỗi** test (kể cả khi test fail) | như test, và tham số thứ hai `testInfo` |
| `test.afterAll` | một lần, sau test cuối | như beforeAll |

Hook đặt ở cấp file áp cho mọi test trong file; đặt trong `test.describe` thì chỉ áp cho nhóm đó.

## Cú pháp

```ts
test.beforeAll(async ({ browser }) => { ... });
test.beforeEach(async ({ page }) => { ... });
test.afterEach(async ({ page }, testInfo) => { ... });
test.afterEach(async ({}, testInfo) => { ... });      // không cần fixture nào: {} rỗng
test.afterAll(async () => { ... });
```

## Ví dụ

```ts
const NOTE = 'Check plant A301 stock';

// Một lần cho cả file: tạo ghi chú trên server, mọi test đều thấy.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();          // beforeAll không có page → tự mở
  await page.goto('/');
  await page.getByLabel('Note').fill(NOTE);
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.locator('#notes li', { hasText: NOTE })).toBeVisible();
  await page.close();                            // tự mở thì tự đóng
});

// Trước mỗi test: một trang mới đã mở sẵn.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
});

test.afterEach(async ({}, testInfo) => {
  console.log(`finished: ${testInfo.title} → ${testInfo.status}`);   // passed / failed / timedOut
});

test('the prepared note is listed', async ({ page }) => {
  await expect(page.locator('#notes li', { hasText: NOTE })).toBeVisible();
});
```

Thứ tự chạy khi file có 2 test:

```
beforeAll
beforeEach → test 1 → afterEach
beforeEach → test 2 → afterEach
afterAll
```

## Hook hay fixture?

Hook đơn giản, hợp cho một file. Khi nhiều file cần cùng một chuẩn bị + dọn dẹp, hãy viết **fixture** (xem [pw-fixtures](#/syntax/pw-fixtures)): chỉ test nào xin fixture mới chạy nó, và phần dọn dẹp nằm ngay cạnh phần chuẩn bị.

## Lỗi hay gặp

- **Xin `page` trong `beforeAll`** → lỗi "page fixture is not available in beforeAll". Dùng `browser.newPage()` (xem [pw-browser-context](#/syntax/pw-browser-context)) và nhớ `page.close()`.
- **Viết `test.afterEach(async (testInfo) => ...)`**: tham số đầu luôn là object fixture. `testInfo` là tham số **thứ hai**: `async ({}, testInfo) =>`.
- **Gán `page` từ beforeEach vào biến ngoài rồi dùng trong test**: không cần — `page` trong beforeEach và trong test là **cùng một** page. Cứ xin `{ page }` trong test.
- **Dữ liệu tạo trong beforeAll bị test sửa/xoá** → test sau thấy trạng thái lạ. Tạo dữ liệu riêng cho mỗi test (beforeEach) nếu test thay đổi nó.
- **beforeAll fail** → mọi test của file fail/skip. Hãy để thông báo lỗi trong hook thật rõ ràng.
