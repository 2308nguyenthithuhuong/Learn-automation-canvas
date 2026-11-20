# A4-05 — `finally`: dọn dẹp luôn chạy, kể cả khi lỗi

Test trên môi trường dùng chung thường phải **thay đổi dữ liệu tạm thời** (chặn một đơn, bật một cấu hình…) rồi **trả lại như cũ**. Nếu test hỏng giữa chừng mà không trả lại, các test sau và đồng nghiệp sẽ gặp dữ liệu "bẩn".

[A] **`finally { ... }`** chạy **luôn luôn** sau `try`: dù `try` thành công, ném lỗi hay `return`.

```ts
await api.updateStatus(id, 'Blocked');
try {
  await checkSomething();                       // may throw
} finally {
  await api.updateStatus(id, originalStatus);   // runs in every case
}
```

Nếu `try` ném lỗi, lỗi đó vẫn tiếp tục bay ra ngoài *sau khi* `finally` chạy xong — test vẫn fail đúng lý do.

## Hai cái bẫy

**1. Cleanup hỏng che mất lỗi thật.** Nếu việc trả lại cũng ném lỗi, lỗi đó sẽ *thay thế* lỗi gốc, và báo cáo sẽ nói sai nguyên nhân. Trong các bộ test thật, cleanup được làm "êm" (quietly): bắt lỗi của cleanup, in cảnh báo, và không ném tiếp:

```ts
async function restoreQuietly(restore: () => Promise<unknown>, what: string): Promise<void> {
  try {
    await restore();
  } catch (error) {
    console.warn(`[cleanup] ${what} was not restored: ${String(error)}`);
  }
}
```

**2. `return` không có `await` trong `try`.** `return inspect(order)` trả về Promise ngay lập tức, nên `finally` chạy **trước khi** `inspect` làm xong. Viết `return await inspect(order)`.

## Đề bài

Viết `inspectWhileBlocked(api, id, inspect)` trong `work.ts`:

1. Đọc đơn và nhớ trạng thái ban đầu.
2. Chuyển đơn sang `Blocked`.
3. Đọc lại đơn và chạy `await inspect(order)` (đây là phần "kiểm tra", có thể ném lỗi).
4. Trong `finally`: trả đơn về trạng thái ban đầu. Nếu việc trả lại thất bại, chỉ `console.warn`, không ném lỗi.

Nếu `inspect` ném lỗi, `inspectWhileBlocked` phải ném **chính lỗi đó**.

## Kiểm tra ẩn

- `inspect` thành công hoặc ném lỗi: đơn luôn được trả về trạng thái ban đầu (cleanup đã được gọi), lỗi của `inspect` được ném ra nguyên vẹn.
- Trong lúc `inspect` (chậm) đang chạy, đơn vẫn phải đang `Blocked`.
- Việc trả lại thất bại: không được che lỗi của `inspect`, và không làm hỏng lần chạy thành công.
