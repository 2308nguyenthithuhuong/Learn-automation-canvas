---
id: pw-reading-errors
title: Đọc log lỗi của Playwright — timeout, toHaveURL, expect.poll, bị đẩy về /login
cat: B
summary: Cách đọc một thông báo lỗi Playwright theo thứ tự — lệnh nào fail, call log nói gì, ảnh/trace cho thấy gì — để tìm nguyên nhân thật thay vì tăng timeout.
related: pw-screenshot-trace, pw-auto-waiting, pw-timeouts, pw-page-assertions, pw-expect-poll, pw-storage-state, pw-strict-mode
---

## Là gì

Khi test fail, Playwright in ra một **log lỗi**. Người mới thường chỉ đọc chữ "Timeout" rồi tăng timeout. Người có kinh nghiệm đọc log theo một **thứ tự cố định** và thường tìm ra nguyên nhân trong một phút:

1. **Lệnh nào fail?** Dòng đầu: `locator.click`, `expect(page).toHaveURL`, `expect.poll`… Lệnh fail **không phải lúc nào cũng là** lệnh có lỗi; thường lỗi nằm ở lệnh **trước** nó.
2. **Expected / Received**: mong đợi gì, nhận được gì.
3. **Call log**: Playwright đã làm gì trong lúc chờ (tìm thấy phần tử chưa, bị gì chặn).
4. **Ảnh chụp lúc fail và trace** (xem [pw-screenshot-trace](#/syntax/pw-screenshot-trace)): trang đang ở màn hình nào?
5. Kết luận: **chờ lâu hơn có giúp không?** Nếu thứ bạn chờ không bao giờ xảy ra, câu trả lời là không.

## Cú pháp

Hình dạng chung của một log lỗi:

```ts
Error: <lệnh fail>: <tóm tắt>
Locator: <locator đang dùng>          // với assertion trên locator
Expected: <mong đợi>
Received: <thực tế>
Timeout: <ms>
Call log:
  - <Playwright đã làm gì, từng dòng>
   at orders.spec.ts:14:22            // dòng code fail
```

## Ví dụ 1: timeout của click()

```
Error: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('[type=submit]')
```

Chỉ có `waiting for ...`, **không có** `locator resolved to …` → locator **chưa từng khớp** phần tử nào. Nguyên nhân: selector sai. Sửa locator (thường là dùng `getByRole`), không tăng timeout.

```
Error: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Save' })
  - locator resolved to <button disabled id="save">Save</button>
  - attempting click action
  - waiting for element to be visible, enabled and stable
  - element is not enabled
  - retrying click action
```

Tìm **thấy** nút nhưng nút **disabled** (hoặc `element is not visible`, `<div class="overlay"> intercepts pointer events` = bị lớp khác che). Câu hỏi đúng: vì sao app chưa bật nút? Thiếu bước nào trước đó? (xem [pw-auto-waiting](#/syntax/pw-auto-waiting))

## Ví dụ 2: log của toHaveURL

```
Error: expect(page).toHaveURL(expected) failed
Expected pattern: /view=order/
Received string:  "http://localhost:4401/"
Timeout: 5000ms
```

Lệnh fail là `toHaveURL`, **không phải** `click()`. Click đã xong không lỗi → Playwright **đã bấm được** link. URL không đổi nghĩa là app **nhận** cú click mà **không làm gì** (ví dụ router chưa sẵn sàng). Chờ lâu hơn vô ích: cú click đã mất. Cách sửa: bấm lại khi URL chưa đổi (`toPass`, xem [pw-to-pass](#/syntax/pw-to-pass)).

## Ví dụ 3: bị đẩy về /login

```
Error: expect(locator).toHaveText(expected) failed
Locator: locator('#profile-status')
Expected pattern: /^Signed in as learner/
Error: element(s) not found
```

`element(s) not found` → phần tử **không tồn tại**, không phải sai chữ. Mở ảnh lúc fail: trình duyệt đang ở **trang đăng nhập**. Vậy session không được khôi phục. Kiểm tra storage state đã lưu: nếu nó là `{"cookies":[],"origins":[]}` thì token nằm ở chỗ storageState không lưu (sessionStorage, xem [pw-storage-state](#/syntax/pw-storage-state)). Hoặc token đã hết hạn (URL có `/login`, response 401 trong trace).

## Ví dụ 4: timeout của expect.poll

```
Error: expect(received).toBe(expected)

Expected: true
Received: false

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
```

Giá trị bạn poll **không bao giờ** đổi. Hỏi: code cập nhật giá trị đó **có từng chạy** không? Thêm tạm `console.log` trong handler. Nếu không in gì, thường là listener gắn **quá muộn** (sau `page.goto`) và lỡ sự kiện. Received cho biết giá trị **cuối cùng** đọc được: `0`, `false`, `''` thường nghĩa là "chưa từng được cập nhật". Thêm `message` vào poll để log dễ hiểu hơn (xem [pw-expect-poll](#/syntax/pw-expect-poll)).

## Ví dụ 5: strict mode và hết giờ cả test

```
Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Open' }) resolved to 3 elements
```

Locator khớp nhiều phần tử → thu hẹp nó (xem [pw-strict-mode](#/syntax/pw-strict-mode)).

```
Test timeout of 30000ms exceeded.
Error: locator.click: Target page, context or browser has been closed
```

Dòng thứ hai chỉ là **hậu quả**: cả test hết giờ nên trang bị đóng. Tìm bước nào tốn thời gian (trong trace), rồi hoặc sửa nó hoặc tăng `test.setTimeout`.

## Đọc nhanh: Received trống hay sai?

```ts try
function diagnose(received: string | null): string {
  if (received === null) return 'element not found → wrong locator, or wrong screen (check the screenshot)';
  if (received.trim() === '') return 'element exists but empty → data not loaded yet, or wrong element';
  return `element shows "${received}" → app state differs from what the test expects`;
}
console.log(diagnose(null));
console.log(diagnose(''));
console.log(diagnose('Signed out'));
```

## Lỗi hay gặp

- **Tăng timeout ngay lập tức** khi thấy chữ "Timeout": chỉ đúng khi app thật sự chậm và **cuối cùng** sẽ xong. Đa số trường hợp là locator sai, sai màn hình, hoặc sự kiện đã lỡ.
- **Chỉ đọc dòng đầu**: phần Call log và Received mới chứa manh mối.
- **Đổ lỗi cho lệnh fail**: `toHaveURL` fail thường do `click` trước đó không có tác dụng; `toHaveText` fail do đăng nhập trước đó không giữ được.
- **Thêm `waitForTimeout` để "chắc ăn"**: che lỗi và làm test chậm, không chữa nguyên nhân.
- **Không mở ảnh/trace**: một tấm ảnh trang đăng nhập trả lời ngay câu "vì sao không thấy phần tử".
