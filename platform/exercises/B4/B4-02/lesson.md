# B4-02 — `toHaveText` hay `toContainText`

Hai assertion này đều đọc **chữ** của phần tử và đều tự thử lại. Chúng khác nhau ở **mức chặt chẽ**.

| Assertion | Pass khi |
|---|---|
| [B] `toHaveText('abc')` | chữ của phần tử **đúng bằng** `abc` (khoảng trắng thừa ở đầu, cuối và giữa được gộp lại) |
| [B] `toContainText('abc')` | chữ của phần tử **chứa** `abc` ở đâu đó |
| [B] `toHaveText(/abc/)` | regex khớp **ở đâu đó**, nên thực chất giống "chứa". Muốn khớp cả chuỗi thì phải neo `^…$` |

```ts
const title = page.locator('.details-panel__title');   // "Sales Order SO-10042 · Item 10"
await expect(title).toContainText('SO-10042');              // pass
await expect(title).toHaveText('Sales Order SO-10042 · Item 10');   // pass
await expect(title).toHaveText('SO-10042');                 // FAIL: thiếu phần còn lại
```

Khi `toHaveText` fail, log in ra cả hai giá trị. Đọc kỹ dòng `Received`: nó cho biết app **thật sự** hiển thị gì.

```
Expected: "SO-10042"
Received: "Sales Order SO-10042 · Item 10"
```

## Đề bài

Panel có hai chỗ ghi mã đơn:

- header: `.details-panel__header > span` chỉ chứa mã đơn `SO-10042`;
- tiêu đề: `.details-panel__title` là `Sales Order SO-10042 · Item 10`.

1. Chạy starter. Đọc log: vì sao `toHaveText('SO-10042')` trên **tiêu đề** fail?
2. Sửa dòng đó thành `toContainText('SO-10042')`.
3. Thêm một assertion `toHaveText` khớp **toàn bộ** tiêu đề.
4. Thêm một assertion `toHaveText('SO-10042')` trên **header** (`key`). Ở đây khớp đúng cả chuỗi là hợp lý.
5. Trả lời quiz.

## Kiểm tra ẩn

- Luật: `expect(title).toContainText('SO-10042')`, `expect(title).toHaveText('Sales Order SO-10042 · Item 10')`, `expect(key).toHaveText('SO-10042')`.
- Luật: không còn `expect(title).toHaveText('SO-10042')`.
