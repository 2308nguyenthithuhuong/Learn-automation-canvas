---
id: pw-value-assertions
title: toBe / toEqual / toContain / toMatch / toBeGreaterThan — so giá trị đã đọc
cat: B
summary: Các matcher so sánh một giá trị thường (chuỗi, số, mảng, object) một lần, không chờ trang.
related: pw-expect, pw-web-first-assertions, pw-expect-message, pw-expect-poll, pw-text-content, regexp, array-literal, object-literal
---

## Là gì

Khi bạn đã có **giá trị trong tay** (một chuỗi đọc từ trang, một mảng tên tab, một con số từ API), bạn so sánh bằng **value matcher**. Chúng chạy **một lần**, không chờ (khác [web-first](#/syntax/pw-web-first-assertions)).

| Matcher | Ý nghĩa | Ví dụ pass |
|---|---|---|
| `toBe(x)` | **cùng một giá trị** (như `===`), cho chuỗi/số/boolean | `expect('Open').toBe('Open')` |
| `toEqual(x)` | **cùng nội dung**, so sâu bên trong mảng/object | `expect(['A','B']).toEqual(['A','B'])` |
| `toContain(x)` | mảng có phần tử `x` / chuỗi có đoạn `x` | `expect(tabs).toContain('Alerts')` |
| `toMatch(re)` | chuỗi khớp regex (hoặc chứa chuỗi) | `expect('SO-10042').toMatch(/^SO-\d{5}$/)` |
| `toBeGreaterThan(n)` | số lớn hơn `n` | `expect(rows.length).toBeGreaterThan(0)` |

Có thêm `toBeLessThan`, `toBeGreaterThanOrEqual`, `toBeTruthy`, `toBeNull`, `toBeUndefined`, `toHaveLength(n)`…

## Cú pháp

```ts
expect(value).toBe(expected);
expect(value).toEqual(expected);
expect(arrayOrString).toContain(item);
expect(text).toMatch(/regex/);
expect(n).toBeGreaterThan(limit);
expect(value, 'message when it fails').toBe(expected);
```

## Ví dụ

```ts
const tabs = page.locator('span.detail-tabs-area__tabs--title');
await expect(tabs).toHaveCount(7);                  // web-first first: wait until loaded
const names = await tabs.allInnerTexts();           // then read once

expect(names).toEqual(['Details', 'Alerts', 'Comments', 'Changelog', 'Timeline', 'Linked Orders', 'Attachments']);
expect(names).toContain('Linked Orders');
expect(names.length).toBeGreaterThan(5);

const key = await page.locator('.details-panel__header > span').innerText();
expect(key).toMatch(/^SO-\d{5}$/);
```

## toBe hay toEqual — thử ngay

Hai mảng có cùng nội dung vẫn là **hai đối tượng khác nhau**. `toBe` so "có phải cùng một cái không" (như `===`), `toEqual` so "nội dung có giống không". Đoạn dưới mô phỏng hai cách so đó bằng JavaScript thuần:

```ts try
const shown = ['Details', 'Alerts'];
const expected = ['Details', 'Alerts'];

// toBe ≈ Object.is / ===
console.log(shown === expected);                                   // false → toBe fails
// toEqual ≈ same content (simplified here with JSON)
console.log(JSON.stringify(shown) === JSON.stringify(expected));   // true  → toEqual passes

// strings and numbers: toBe is fine
console.log('Open' === 'Open', 250 === 250);                       // true true
// toContain on an array / a string
console.log(shown.includes('Alerts'), 'SO-10042'.includes('100')); // true true
// toMatch
console.log(/^SO-\d{5}$/.test('SO-10042'));                        // true
```

So sánh mảng **không quan tâm thứ tự**: sắp xếp cả hai trước khi `toEqual`

```ts try
const fromFeed = ['SO-3', 'SO-1', 'SO-2'];
const onScreen = ['SO-1', 'SO-2', 'SO-3'];
console.log(JSON.stringify([...fromFeed].sort()) === JSON.stringify([...onScreen].sort())); // true
// in a test: expect([...fromFeed].sort()).toEqual([...onScreen].sort());
```

## Lỗi hay gặp

- **`toBe` cho mảng/object** → fail dù nội dung giống: `Expected: [...] Received: [...]` kèm ghi chú "serializes to the same string". Dùng `toEqual`.
- **Dùng value matcher cho dữ liệu trang chưa ổn định**: `expect(await x.innerText()).toBe('Order Confirmed')` đọc trúng chữ cũ. Dùng `toHaveText` hoặc `expect.poll`.
- **So số với chuỗi**: `expect('12').toBe(12)` fail. Chữ đọc từ trang luôn là chuỗi; đổi bằng `Number(text)` nếu cần so số.
- **`toContain` cho chuỗi khi cần khớp cả**: `expect('A310').toContain('A31')` pass. Kiểm tra giá trị chính xác thì dùng `toBe`.
- **Quên `[...arr].sort()`** và gọi `arr.sort()` trực tiếp: hàm `sort` sửa luôn mảng gốc.
