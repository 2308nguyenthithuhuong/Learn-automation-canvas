---
id: pw-describe
title: test.describe — nhóm các test, và describe.serial chạy tuần tự
cat: B
summary: test.describe gom nhiều test thành một nhóm có tên chung, hook, tag và test.use riêng; test.describe.serial bắt các test trong nhóm chạy theo thứ tự và dừng khi một test fail.
related: pw-test, pw-hooks, pw-tags, pw-test-use, pw-storage-state
---

## Là gì

Khi một file có nhiều test về cùng một chủ đề (đăng nhập, bảng orders…), bạn gom chúng vào một **nhóm** bằng `test.describe`. Nhóm giúp:

- báo cáo dễ đọc: `orders › open an order`;
- dùng chung **hook** (`beforeEach`… chỉ áp cho nhóm đó, xem [pw-hooks](#/syntax/pw-hooks));
- dùng chung **tag** (`{ tag: '@orders' }`) và **`test.use`** (ví dụ một storageState riêng).

Nhóm có thể lồng nhau.

**`test.describe.serial`** là biến thể đặc biệt: các test bên trong chạy **đúng thứ tự viết**, trong **cùng một worker**, và **nếu một test fail thì các test sau bị bỏ qua**. Dùng khi các test thật sự là các bước nối tiếp (test 1 tạo dữ liệu, test 2 đọc nó).

## Cú pháp

```ts
test.describe('tên nhóm', () => {
  test('test A', async ({ page }) => { ... });
  test('test B', async ({ page }) => { ... });
});

test.describe('tên nhóm', { tag: '@orders' }, () => { ... });   // có tag

test.describe.serial('tên nhóm', () => {
  test('bước 1', ...);   // chạy trước
  test('bước 2', ...);   // chỉ chạy nếu bước 1 pass
});
```

Hàm truyền vào describe là hàm **thường** (không `async`, không nhận fixture): nó chỉ dùng để khai báo test.

## Ví dụ

```ts
test.describe('orders', { tag: '@orders' }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('the table lists 12 orders', async ({ page }) => { ... });
  test('an order opens in the panel', async ({ page }) => { ... });
});
```

describe.serial thay cho một project setup — đăng nhập một lần, các test sau dùng lại session (xem [pw-storage-state](#/syntax/pw-storage-state)):

```ts
test.describe.serial('sign in once, reuse the session', () => {
  test('sign in and save the session', async ({ page, context }) => {
    await page.goto('/');
    await signIn(page);
    await context.storageState({ path: STATE_FILE });
  });

  test.describe('with the saved session', () => {
    test.use({ storageState: STATE_FILE });
    test('the workspace opens without the login form', async ({ page }) => { ... });
  });
});
```

Chia sẻ một biến giữa các test của serial:

```ts
test.describe.serial('notes prepared by a setup step', () => {
  let note = '';                                     // test đầu điền, test sau đọc
  test('setup: add the shared note', async ({ page }) => {
    note = `Shared note ${Date.now()}`;
    ...
  });
  test('the shared note is listed', async ({ page }) => {
    expect(note, 'the setup step has not run yet').not.toBe('');
    ...
  });
});
```

## Khi nào dùng serial / khi nào không

- **Dùng** khi các test là các bước của một quy trình và chạy riêng lẻ không có nghĩa, hoặc để thay một project `setup` trong một file nhỏ.
- **Không dùng** chỉ vì lười chuẩn bị dữ liệu: serial làm test chậm (không chạy song song) và một lỗi kéo theo cả chuỗi bị skip. Ưu tiên test độc lập + hook/fixture. Ở dự án lớn, đăng nhập một lần nên làm bằng project `setup` + `dependencies` (xem [pw-config](#/syntax/pw-config)).

## Lỗi hay gặp

- **Viết `async () =>` cho describe** hoặc dùng `await` bên trong describe (ngoài test): describe phải đồng bộ, Playwright báo lỗi.
- **Gọi `test.use` trong thân test**: `test.use` chỉ đặt ở cấp file hoặc trong describe.
- **Chia sẻ biến giữa test của describe thường** (không serial): các test có thể chạy ở worker khác nhau, biến sẽ rỗng. Chỉ chia sẻ trong `describe.serial`.
- **Chạy riêng một test giữa chuỗi serial** (`--grep`): test trước không chạy nên biến/file chưa có. Thêm assertion có message như `'the setup step has not run yet'` để lỗi dễ hiểu.
