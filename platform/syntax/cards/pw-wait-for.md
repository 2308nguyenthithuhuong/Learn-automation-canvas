---
id: pw-wait-for
title: locator.waitFor({ state }) — chờ phần tử đạt một trạng thái
cat: B
summary: Dừng test tới khi phần tử có mặt, biến mất, hiện ra hoặc ẩn đi; không kiểm tra gì thêm.
related: pw-to-be-visible, pw-to-be-attached, pw-to-have-count, pw-wait-for-timeout, pw-timeouts, pw-text-content
---

## Là gì

**`waitFor`** là lệnh **chờ thuần tuý**: "đợi tới khi phần tử này ở trạng thái X rồi mới làm tiếp". Nó không phải assertion về nghiệp vụ, mà là một **mốc đồng bộ** (synchronization point) trước khi bạn **đọc** giá trị bằng những lệnh không tự chờ như `textContent()`, `count()`, `allInnerTexts()`.

Ví dụ điển hình: trang hiện **skeleton** (khung xám giả lập nội dung đang tải) trong khi các ô dữ liệu đã có trong DOM nhưng còn trống. Đọc ngay sẽ được chuỗi rỗng. Hãy chờ skeleton **biến mất** trước.

## Cú pháp

```ts
await locator.waitFor();                                   // default: state 'visible'
await locator.waitFor({ state: 'visible' });
await locator.waitFor({ state: 'hidden' });
await locator.waitFor({ state: 'attached' });
await locator.waitFor({ state: 'detached', timeout: 10_000 });
```

## Bốn trạng thái

| `state` | Chờ tới khi phần tử… |
|---|---|
| `'attached'` | có mặt trong DOM (hiện hay ẩn đều được) |
| `'detached'` | **không còn** trong DOM |
| `'visible'` (mặc định) | có trong DOM **và** đang hiện |
| `'hidden'` | ẩn đi **hoặc** không có trong DOM |

Timeout mặc định là `actionTimeout` của config (hoặc không giới hạn nếu không đặt) — đặt `timeout` rõ ràng khi bạn biết app chậm.

## Ví dụ

```ts
// The value cells exist (empty) while the skeleton shows: wait for the data first
await page.locator('.skeleton').waitFor({ state: 'detached', timeout: 10_000 });

const key = await page.locator('#order-key').textContent();
expect(key).toBe('SO-10042');
```

```ts
// wait for the result list to appear before reading all rows at once
await page.locator('.result-row').first().waitFor();
const rows = await page.locator('.result-row').allInnerTexts();
```

## waitFor hay expect?

- Muốn **khẳng định** điều gì (test fail có ý nghĩa nghiệp vụ) → `await expect(x).toBeVisible()` / `toHaveCount(0)`.
- Muốn **chờ để đọc** giá trị sau đó → `waitFor`. Kết quả gần như nhau; khác ở ý định và ở báo lỗi.

## Lỗi hay gặp

- **Locator khớp nhiều phần tử** → strict mode violation. Ví dụ có 5 hàng skeleton: dùng `page.locator('.skeleton').first()` hoặc `expect(page.locator('.skeleton')).toHaveCount(0)`.
- **Nhầm `'hidden'` với `'detached'`**: phần tử ẩn mà vẫn trong DOM thì `'hidden'` xong ngay, `'detached'` vẫn chờ.
- **`state: 'visible'` cho phần tử vốn luôn có** (như khung trang): xong ngay, không đợi dữ liệu nào. Chờ thứ **thật sự thay đổi** khi dữ liệu tới.
- **Thay `waitFor` bằng `waitForTimeout(3000)`** — xem [waitForTimeout](#/syntax/pw-wait-for-timeout).
