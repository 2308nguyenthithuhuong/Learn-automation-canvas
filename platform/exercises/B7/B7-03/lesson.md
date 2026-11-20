# B7-03 — Debug: storageState không giữ được sessionStorage

Bài **debug**. Spec giống hệt B7-02, chỉ khác **bản app**: lần này app không nhớ gì trong localStorage, token đăng nhập chỉ nằm trong **sessionStorage**. Rất nhiều SPA doanh nghiệp làm đúng như vậy.

## Đọc log

Test thứ hai fail, đại loại:

```
Error: expect(locator).toHaveText(expected) failed
Locator: locator('#profile-status')
Expected pattern: /^Signed in as learner/
Error: element(s) not found
```

Hỏi theo thứ tự:

1. Phần tử không tồn tại, hay tồn tại mà sai chữ? → **không tồn tại**. Mở ảnh chụp lúc fail: trình duyệt đang ở **trang đăng nhập**.
2. Test đầu đã lưu gì? Starter in ra `saved storage state: {"cookies":[],"origins":[]}`: **rỗng**.
3. Vậy token ở đâu? Hỏi thẳng trình duyệt:

```ts
const token = await page.evaluate(() => sessionStorage.getItem('mini-ops.token'));
```

[B] `page.evaluate(fn)` chạy `fn` **trong trang** và trả kết quả về test (chi tiết ở B8).

Kết luận: **storageState chỉ lưu cookie và localStorage, không lưu sessionStorage**. sessionStorage gắn với từng tab và mất khi tab đóng; context mới của test sau không có token, nên app đưa bạn về trang đăng nhập.

Tăng timeout hay chạy lại đều vô ích: session không bao giờ được khôi phục.

## Đề bài

1. Trong test đầu, **chứng minh nguyên nhân** bằng assertion: đọc token từ sessionStorage (phải bắt đầu bằng `tok_`), rồi kiểm tra `JSON.stringify(state)` **không chứa** token đó (`not.toContain`).
2. Trong test thứ hai, đổi mong đợi cho đúng sự thật: chờ trang đăng nhập (`Sign in to Mini Ops`), in ra một dòng bắt đầu bằng `session not restored`, rồi **đăng nhập lại** và chờ `Signed in as learner`.
3. Trả lời quiz.

Cách sửa tận gốc (không phải đăng nhập lại) là bài kế tiếp.

## Kiểm tra ẩn

- Luật: có đọc `sessionStorage`; có `not.toContain(`; chưa dùng `addInitScript`.
- Output có `session not restored`; server thấy 2 lần đăng nhập; cả hai test vào được Workspace.
