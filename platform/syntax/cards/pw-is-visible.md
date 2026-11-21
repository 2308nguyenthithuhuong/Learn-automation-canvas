---
id: pw-is-visible
title: isVisible() / isEditable() — hỏi trạng thái ngay lúc này
cat: B
summary: Trả về true/false về trạng thái hiện tại của phần tử (hiển thị, sửa được, bật, đã chọn) mà không chờ; dùng để rẽ nhánh, không dùng để kiểm tra.
related: pw-locator-or, pw-to-be-visible, pw-to-be-enabled, pw-web-first-assertions, pw-wait-for
---

## Là gì

Các hàm `is...()` **hỏi một câu và nhận câu trả lời ngay**: phần tử này *bây giờ* có hiển thị không, có sửa được không? Kết quả là `true` hoặc `false` (kiểu `boolean`). Chúng **không chờ** và **không làm test fail**.

| Hàm | `true` khi |
|---|---|
| `isVisible()` | phần tử tồn tại và đang hiển thị (có kích thước, không `display:none`/`visibility:hidden`) |
| `isHidden()` | ngược lại với isVisible (kể cả khi không tồn tại) |
| `isEditable()` | ô nhập được bật và không `readonly` |
| `isEnabled()` / `isDisabled()` | bật / tắt |
| `isChecked()` | checkbox / radio đang được chọn |

## Cú pháp

```ts
const shown: boolean = await locator.isVisible();
const editable: boolean = await locator.isEditable();
```

## Ví dụ

Rẽ nhánh theo trạng thái — sau khi đã **chờ** màn hình ổn định:

```ts
await expect(markPrioritized.or(noActions)).toBeVisible();   // chờ một trong hai
const state = (await markPrioritized.isVisible()) ? 'actions' : 'empty';
```

Ghi lại trạng thái để báo cáo, không phải để kiểm tra:

```ts
const comment = page.locator('#comment');
console.log(`comment editable for this role: ${await comment.isEditable()}`);
```

Muốn **khẳng định** thì dùng assertion web-first:

```ts
await expect(page.locator('#comment')).toBeEditable();
await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();
```

## So sánh

| | `await x.isVisible()` | `await expect(x).toBeVisible()` |
|---|---|---|
| Trả về | `true` / `false` | pass hoặc ném lỗi |
| Chờ | **không** | có, tới `expect.timeout` |
| Dùng để | rẽ nhánh (`if`) | kiểm tra yêu cầu |

## Lỗi hay gặp

- **`expect(await x.isVisible()).toBe(true)`**: hỏi đúng một lần; nếu phần tử xuất hiện chậm 100 ms là fail. Viết `await expect(x).toBeVisible()`.
- **Gọi ngay sau một hành động**: sau `click()` mở menu, `isVisible()` có thể chạy trước khi menu mở → `false`. Chờ trước (ví dụ với [`or`](#/syntax/pw-locator-or)), rồi mới hỏi.
- **`if (locator.isVisible())` quên `await`**: một Promise luôn "truthy" → nhánh `if` luôn chạy. Phải `if (await locator.isVisible())`.
- **Nghĩ rằng `isVisible()` chờ theo `timeout`**: tham số `timeout` của nó đã bị bỏ qua từ lâu; nó luôn trả lời ngay.
- **`isEditable()` trên phần tử không phải ô nhập** → ném lỗi. Chỉ dùng cho input, textarea, select, hoặc phần tử `contenteditable`.
