---
id: pw-text-content
title: textContent / innerText / allInnerTexts — đọc chữ của phần tử
cat: B
summary: Đọc chữ của một hay nhiều phần tử vào biến; textContent đọc cả chữ ẩn, innerText chỉ chữ hiển thị; không tự chờ nội dung đúng.
related: pw-to-have-text, pw-web-first-assertions, pw-count, pw-value-assertions, pw-expect-poll, array-map
---

## Là gì

Đôi khi bạn cần **lấy chữ ra** để dùng tiếp: in ra log, so sánh hai danh sách, tính tổng. Các hàm này đọc chữ của phần tử và trả về một chuỗi (string) hoặc một mảng chuỗi:

| Hàm | Trả về | Đọc gì |
|---|---|---|
| `locator.textContent()` | `string \| null` | **mọi** chữ trong DOM, kể cả phần ẩn, giữ nguyên khoảng trắng |
| `locator.innerText()` | `string` | chữ **như đang hiển thị** (bỏ phần ẩn, theo xuống dòng của CSS) |
| `locator.allTextContents()` | `string[]` | `textContent` của **mọi** phần tử khớp |
| `locator.allInnerTexts()` | `string[]` | `innerText` của **mọi** phần tử khớp |

`textContent()` và `innerText()` cần **đúng một** phần tử (strict mode). Hai hàm `all...` nhận bao nhiêu cũng được, kể cả 0 (trả `[]`).

## Cú pháp

```ts
const text = await locator.textContent();       // string | null
const shown = await locator.innerText();        // string
const list = await locator.allInnerTexts();     // string[]
const raw = await locator.allTextContents();    // string[]
```

## Ví dụ

```ts
const actions = page.locator('[id^="Action_"]:visible');
await expect(actions).toHaveCount(2);                   // 1. CHỜ đủ phần tử
console.log(await actions.allInnerTexts());             // 2. rồi mới đọc → ['Refresh', 'Export']

const shown = await page.locator('tbody tr td:first-child').allTextContents();
expect([...orders].sort()).toEqual([...shown].sort());  // so với danh sách lấy từ nơi khác
```

`textContent()` có thể trả `null`, và thường có khoảng trắng thừa — làm sạch trước khi so (chạy được):

```ts try
const raw: string | null = '\n   SO-10003  \n';
const value = (raw ?? '').trim();
console.log(JSON.stringify(raw), '→', JSON.stringify(value));

const cells = ['  SO-1 ', 'SO-2\n'];
console.log(cells.map((c) => c.trim()));   // ['SO-1', 'SO-2']
```

## textContent vs hiển thị

`textContent` đọc DOM, **không quan tâm phần tử có hiển thị hay không**. Một ô trong mục đang thu gọn, một tooltip đã đóng vẫn có `textContent`. Vì vậy "đọc được chữ" **không chứng minh** người dùng nhìn thấy nó. Nếu yêu cầu là "người dùng thấy X", hãy dùng `await expect(locator).toBeVisible()` và [toHaveText](#/syntax/pw-to-have-text); với nhiều phần tử, `innerText`/`allInnerTexts` gần với thứ người dùng thấy hơn.

## Đọc rồi so, hay assert trực tiếp?

```ts
// ✘ đọc một lần, không chờ: nếu dữ liệu chưa tải xong → fail ngẫu nhiên
expect(await status.textContent()).toBe('Complete');
// ✔ web-first: tự đọc lại tới khi đúng hoặc hết thời gian
await expect(status).toHaveText('Complete');
```

Chỉ đọc vào biến khi bạn thật sự cần giá trị (in log, tính toán, so với nguồn khác). Nếu cần đọc lại nhiều lần tới khi đúng, bọc trong [expect.poll](#/syntax/pw-expect-poll).

## Lỗi hay gặp

- **Quên `await`**: `const t = locator.textContent()` cho bạn một Promise, không phải chuỗi. In ra sẽ thấy `Promise { <pending> }`.
- **Đọc trước khi dữ liệu có**: các hàm này **không chờ nội dung**. `allInnerTexts()` trên bảng chưa tải trả `[]` ngay. Chờ trước bằng `toHaveCount` / `toBeVisible`.
- **So sánh không `trim()`**: `'  SO-1 ' === 'SO-1'` là `false`.
- **Dùng `textContent()` trên locator nhiều phần tử** → strict mode violation. Dùng `allTextContents()` hoặc thu hẹp locator.
- **Bỏ qua `null`**: `textContent()` có kiểu `string | null`; TypeScript sẽ nhắc. Viết `(await x.textContent()) ?? ''`.
