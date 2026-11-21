---
id: pw-web-first-assertions
title: Web-first vs value assertion — chờ trang, hay so một lần
cat: B
summary: await expect(locator).toX() hỏi lại trang tới khi đúng; expect(await đọc()).toX() chỉ so giá trị đã đọc, không chờ.
related: pw-expect, pw-value-assertions, pw-to-be-visible, pw-to-have-count, pw-expect-poll, pw-auto-waiting
---

## Là gì

Trang web **thay đổi theo thời gian**: dữ liệu tải chậm, có chữ "Loading…" trước, nút lúc đầu bị khoá. Nếu bạn đọc trang **một lần** ngay sau khi bấm, rất có thể bạn đọc trúng trạng thái "chưa xong".

- **Web-first assertion** (assertion "ưu tiên trang web"): bạn đưa cho `expect` một **locator** (cách tìm phần tử) hoặc `page`. Playwright **hỏi lại trang nhiều lần** cho tới khi điều kiện đúng, hoặc hết thời gian chờ (`expect.timeout`, mặc định 5 giây). Đây là cách đúng cho mọi thứ hiện trên trang.
- **Value assertion** (assertion giá trị): bạn tự đọc ra một giá trị (`await x.isVisible()`, `await x.count()`, `await x.innerText()`), rồi so sánh. Giá trị đó đã "đông cứng", nên `expect` **không chờ**.

Đây là nguyên nhân số một của test "lúc pass lúc fail" (flaky).

## Cú pháp

```ts
// web-first: locator in, await in front of expect
await expect(locator).toBeVisible();
await expect(locator).toHaveCount(n);
await expect(locator).toHaveText(text);
await expect(page).toHaveURL(regex);

// value: await INSIDE, the value is read once
expect(await locator.isVisible()).toBe(true);    // does not wait
expect(await locator.count()).toBe(2);           // does not wait
```

**Mẹo nhìn nhanh**: `await expect(locator)` → web-first. `expect(await …)` → value.

## Ví dụ

Tab Alerts tải sau 2,5 giây:

```ts
await page.getByText('Alerts', { exact: true }).click();
const cards = page.locator('.alert-card');

// ✘ reads "false" while "Loading alerts…" is shown → fails at once
// expect(await cards.filter({ hasText: 'LATE01' }).isVisible()).toBe(true);

// ✔ asks the page again and again until the card is there
await expect(cards.filter({ hasText: 'LATE01' })).toBeVisible();
await expect(cards).toHaveCount(2);
```

Có message (lời giải thích khi fail) — web-first cũng nhận message như value:

```ts
await expect(cards, 'the order should carry exactly two alerts').toHaveCount(2);
```

## So sánh

| | Web-first | Value |
|---|---|---|
| Đưa vào | `Locator`, `page` | chuỗi, số, mảng, object |
| Chờ | có, tới `expect.timeout` | không |
| Log khi fail | `Timeout 5000ms`, "waiting for locator…" | `Expected: true / Received: false`, fail ngay |
| Dùng cho | mọi thứ hiển thị trên trang | dữ liệu đã đọc xong, tính toán, API |

## Khi nào dùng value assertion

Khi bạn **cần chính giá trị** để làm việc khác: so cả mảng tên tab với một danh sách, kiểm tra định dạng bằng regex, tính tổng. Khi đó hãy chắc chắn trang **đã ổn định** trước khi đọc (ví dụ bằng một web-first assertion trước đó, như `await expect(tabs).toHaveCount(7)`). Nếu giá trị cần đọc lại nhiều lần, dùng [expect.poll](#/syntax/pw-expect-poll).

## Lỗi hay gặp

- **`expect(await x.isVisible()).toBe(true)`** — không chờ. Đổi thành `await expect(x).toBeVisible()`.
- **Chữa bằng `waitForTimeout(3000)`** — "chữa" được trên máy bạn, fail lại trên máy chậm hơn, và làm test chậm trên máy nhanh. Dùng web-first thay vì đoán thời gian.
- **Quên `await` trước `expect(locator)`** — assertion chạy "lơ lửng", test có thể pass mà chưa kiểm tra gì.
