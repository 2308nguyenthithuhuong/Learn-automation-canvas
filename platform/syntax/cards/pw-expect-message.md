---
id: pw-expect-message
title: expect(x, 'message') — viết lý do fail bằng lời
cat: B
summary: Tham số thứ hai của expect là một câu giải thích hiện đầu báo lỗi, để người đọc biết ngay điều gì sai về nghiệp vụ.
related: pw-expect, pw-value-assertions, pw-web-first-assertions, pw-expect-poll, pw-expect-soft
---

## Là gì

Khi một assertion fail, Playwright in ra "mong đợi X, nhận được Y". Nhưng người đọc báo cáo (có thể không phải bạn, có thể là 3 tháng sau) vẫn phải đoán: **Y sai thì nghĩa là gì về nghiệp vụ?** Tham số thứ hai của `expect` là một **message** (lời nhắn) bạn tự viết, in ngay đầu lỗi.

Dùng được cho cả value assertion lẫn web-first assertion. Với `expect.poll`, message nằm trong object tuỳ chọn: `{ message }`.

## Cú pháp

```ts
expect(value, 'what this failure means').toBe(expected);
await expect(locator, 'what this failure means').toHaveText(text);
await expect.poll(fn, { message: 'what this failure means', timeout: 10_000 }).toBe(x);
```

## Ví dụ

```ts
const key = page.locator('.details-panel__header > span');
const tabs = page.locator('span.detail-tabs-area__tabs--title');

await expect(key, 'the panel opened on another order than the one under test').toHaveText('SO-10042');
await expect(tabs, 'the panel did not finish loading, or a tab was added or removed').toHaveCount(7);

const response = await page.request.get('/api/profile');
expect(response.status(), 'the profile API refused our token').toBe(200);
```

Báo lỗi khi đó bắt đầu bằng câu của bạn:

```
Error: the panel opened on another order than the one under test

expect(locator).toHaveText(expected)
Expected string: "SO-10042"
Received string: "SO-10001"
```

Message có thể ghép giá trị bằng [template literal](#/syntax/template-literal):

```ts try
const code = 'LATE01';
const message = `alert ${code} is not raised on the order (or raised twice)`;
console.log(message);
```

## Viết message tốt

- Nói **hậu quả nghiệp vụ**, không lặp lại code: "the order is fulfilled from the wrong plant" tốt hơn "plant is not A310".
- Một câu, viết như khi mọi thứ **đã sai**: "X did not happen", "Y should …".
- Không cần ghi giá trị mong đợi/nhận được — Playwright đã in.

## Lỗi hay gặp

- **Đặt message vào matcher**: `toBe(200, 'message')` — matcher không nhận message. Message là tham số **thứ hai của `expect`**.
- **Với `expect.poll` viết `expect.poll(fn, 'message')`**: sai, poll nhận object `{ message }`.
- **Message chung chung** như `'failed'` hay `'check'` — không giúp ai cả.
