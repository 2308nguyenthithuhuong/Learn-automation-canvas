---
id: pw-expect-soft
title: expect.soft — ghi lại lỗi, chạy tiếp, báo tất cả ở cuối
cat: B
summary: Assertion "mềm": khi sai, test được đánh dấu fail nhưng vẫn chạy tiếp, để một lần chạy thấy được mọi chỗ sai.
related: pw-expect, pw-to-have-text, pw-expect-message, pw-step
---

## Là gì

`expect` thường là **cứng**: sai một cái là test **dừng ngay**. Nếu panel có 6 trường cần kiểm tra và trường thứ 2 sai, bạn sẽ không biết 4 trường sau đúng hay sai cho tới lần chạy sau.

**`expect.soft`** là assertion **mềm**: khi sai, Playwright **ghi lại lỗi**, đánh dấu test là fail, nhưng **chạy tiếp**. Cuối test, báo cáo liệt kê mọi lỗi mềm.

## Cú pháp

```ts
await expect.soft(locator).toHaveText(text);        // web-first, still waits
expect.soft(value).toBe(expected);                  // value
await expect.soft(locator, 'message').toHaveText(text);
```

## Ví dụ

```ts
const field = (label: string) =>
  page.locator('.details-section tr', { has: page.locator('th', { hasText: new RegExp(`^${label}$`) }) }).locator('td');

// Precondition: everything below is about this order → keep it a HARD expect
await expect(page.locator('.details-panel__header > span')).toHaveText('SO-10042');

// Independent fields: collect every mismatch
await expect.soft(field('Material Number')).toHaveText('102047');
await expect.soft(field('Plant')).toHaveText('A310');
await expect.soft(field('Quantity')).toHaveText('250');
await expect.soft(field('Active Stage')).toHaveText('In Production');
```

Nếu Plant và Quantity cùng sai, báo cáo hiện **cả hai** lỗi trong một lần chạy.

## Khi nào dùng / khi nào không

| Dùng `expect` thường | Dùng `expect.soft` |
|---|---|
| Điều kiện tiên quyết (đúng đơn hàng, đã đăng nhập, panel đã mở) | Các trường độc lập trên cùng một màn hình |
| Bước sau phụ thuộc vào bước này (phải mở được tab mới bấm trong tab) | Đối chiếu nhiều giá trị với một bảng dữ liệu |

Nếu điều kiện tiên quyết sai mà vẫn chạy tiếp, mọi lỗi sau đều là "rác" (so dữ liệu của sai đơn hàng).

## Lỗi hay gặp

- **Dùng `expect.soft` cho mọi thứ**: một bước hỏng kéo theo hàng chục lỗi vô nghĩa và test chạy tới hết thời gian. Giữ điều kiện tiên quyết là `expect` cứng.
- **Quên `await`** trước `expect.soft(locator)` — vẫn cần, vì nó vẫn chờ.
- **Nghĩ test "pass vì chạy tới cuối"**: chỉ cần một lỗi mềm là test fail.
