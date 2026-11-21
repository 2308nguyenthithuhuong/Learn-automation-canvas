---
id: pw-wait-for-function
title: page.waitForFunction(fn, arg, { timeout }) — chờ tới khi một điều kiện TRONG trình duyệt đúng
cat: B
summary: Chạy lặp lại hàm fn trong trang cho tới khi nó trả về giá trị truthy (hoặc hết timeout); dùng khi điều cần chờ không hiện ra màn hình.
related: pw-evaluate, pw-expect-poll, pw-wait-for, pw-timeouts, pw-browser-storage
---

## Là gì

"Thấy trên màn hình" chưa chắc là "app đã sẵn sàng". Ví dụ: tiêu đề đã hiện nhưng app chưa nạp xong cấu hình `window.APP_CONFIG`. [Web-first assertion](#/syntax/pw-web-first-assertions) chỉ chờ được những gì locator nhìn thấy. Còn **`page.waitForFunction(fn)`** chạy `fn` **trong trình duyệt** nhiều lần, tới khi `fn` trả về giá trị **truthy** (giá trị được coi là đúng: `true`, số khác 0, chuỗi khác rỗng, object…). Nếu tới `timeout` vẫn chưa đúng, nó ném lỗi.

## Cú pháp

```ts
await page.waitForFunction(() => điềuKiện);
await page.waitForFunction((arg) => điềuKiện(arg), arg, { timeout: 15_000 });

// no arg but you need options → pass undefined as the 2nd parameter
await page.waitForFunction(() => điềuKiện, undefined, { timeout: 15_000 });
```

- Tham số thứ 2 là **`arg`**, thứ 3 mới là **options**. Đây là bẫy lớn nhất.
- Kết quả trả về là một "handle"; thường bạn bỏ qua nó và đọc lại bằng `page.evaluate`.

## Ví dụ

### 1. Chờ app khởi động thật sự

```ts
await expect(page.getByRole('heading', { name: 'Workspace' })).toBeVisible();

// Visible is not booted: wait for the config AND for content inside app-root.
await page.waitForFunction(
  () => !!window.APP_CONFIG && (document.querySelector('app-root')?.childElementCount ?? 0) > 0,
  undefined,
  { timeout: 15_000 },
);
const config = await page.evaluate(() => window.APP_CONFIG);
```

### 2. Có tham số

```ts
await page.waitForFunction((key) => sessionStorage.getItem(key) !== null, 'mini-ops.token', { timeout: 10_000 });
```

### 3. Truthy là gì — thử ngay

```ts try
const values = [true, 1, 'ok', {}, [], false, 0, '', null, undefined];
for (const v of values) console.log(JSON.stringify(v), '→', !!v ? 'truthy (stop waiting)' : 'falsy (keep waiting)');
```

## So sánh với cách khác

| Cần chờ | Dùng |
|---|---|
| Phần tử hiện / chữ đúng | `await expect(locator).toBeVisible()` / `toHaveText` |
| Điều kiện trong trình duyệt (window, storage, DOM phức tạp) | `page.waitForFunction` |
| Một giá trị Node tính được (biến đếm frame, gọi API) | [expect.poll](#/syntax/pw-expect-poll) |
| Một response mạng | [page.waitForResponse](#/syntax/pw-wait-for-response) |

## Lỗi hay gặp

- **Truyền options ở vị trí thứ 2**: `page.waitForFunction(fn, { timeout: 15_000 })` → object đó bị hiểu là `arg`, timeout **không** áp dụng (vẫn dùng mặc định). Viết `page.waitForFunction(fn, undefined, { timeout: 15_000 })`.
- **Dùng biến của test trong `fn`** mà không truyền qua `arg` → `ReferenceError` (giống [evaluate](#/syntax/pw-evaluate)).
- **`fn` không bao giờ truthy vì viết thiếu `return`** trong thân hàm có ngoặc nhọn: `() => { window.APP_CONFIG }` trả về `undefined`. Viết `() => !!window.APP_CONFIG` hoặc thêm `return`.
- **Thay mọi `expect` bằng waitForFunction**: lỗi của nó chỉ nói "Timeout exceeded", không nói giá trị thực. Với thứ nhìn thấy được, assertion cho thông báo lỗi tốt hơn.
