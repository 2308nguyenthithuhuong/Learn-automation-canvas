# B6-03 — `beforeAll`, `beforeEach`, `afterEach`

Nhiều test trong một file thường cần cùng một thứ: cùng dữ liệu, cùng trang mở sẵn. Viết lại trong từng test thì dài và dễ sai. **Hook** (móc) là các hàm Playwright tự gọi trước/sau test.

## Khái niệm

| Hook | Chạy khi nào | Dùng cho |
|---|---|---|
| [B] `test.beforeAll` | **một lần**, trước test đầu tiên của file (hoặc describe) | tạo dữ liệu dùng chung, đắt tiền |
| [B] `test.beforeEach` | trước **mỗi** test | mở trang, đưa app về trạng thái đầu |
| [B] `test.afterEach` | sau **mỗi** test, kể cả khi test fail | ghi log, dọn dẹp |
| [B] `test.afterAll` | một lần, sau test cuối | dọn dữ liệu dùng chung |

- `page` là fixture **của từng test**: mỗi test có một page mới. `beforeAll` chạy một lần cho nhiều test nên **không có** `page`; nó nhận fixture dùng chung `browser` và tự mở trang: `const page = await browser.newPage()` (nhớ `page.close()` khi xong). Trang này vẫn dùng `baseURL` của config, nên `page.goto('/')` chạy bình thường.
- Tham số thứ hai của hook là `testInfo`: `testInfo.title`, `testInfo.status` (`'passed'`, `'failed'`…). Khi không cần fixture nào, viết `async ({}, testInfo) => …`.

```ts
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  // ... create shared data ...
  await page.close();
});
test.afterEach(async ({}, testInfo) => {
  console.log(`${testInfo.title}: ${testInfo.status}`);
});
```

## Đề bài

Ghi chú trên trang **Noisy page** được lưu ở server, nên test nào cũng thấy.

Starter tạo ghi chú trong `beforeEach`, tức là **mỗi test một lần**: test thứ hai thấy 2 ghi chú và fail.

1. Chuyển việc tạo ghi chú sang `test.beforeAll` (dùng `browser.newPage()`).
2. `beforeEach` chỉ còn: mở trang và chờ heading `Noisy page`.
3. Thêm `test.afterEach` in ra `finished: <tên test> → <trạng thái>`.

## Kiểm tra ẩn

- App ghi nhận đúng **một** ghi chú được tạo trong cả lần chạy.
- 2 test chạy và pass; output có dòng `finished: … → passed`.
