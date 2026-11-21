---
id: pw-rejects-to-throw
title: expect(promise).rejects.toThrow() — khẳng định một việc PHẢI thất bại
cat: B
summary: Chờ một promise và khẳng định nó bị từ chối (ném lỗi), có thể kiểm tra cả nội dung lỗi bằng chuỗi hoặc regex.
related: pw-expect, pw-click, pw-timeouts, promise, async-await, try-catch-finally, regexp
---

## Là gì

Có lúc thứ cần kiểm thử chính là **sự thất bại**: "bấm với timeout 1 giây thì phải hết giờ, vì nút còn bị khoá", "hàm publish phải báo lỗi khi không ghi được gì". Nếu bạn cứ `await` việc đó, test sẽ fail vì lỗi. Bạn cần nói "tôi **mong đợi** việc này ném lỗi".

Một **promise** là "lời hứa về một kết quả sẽ có sau" (xem [promise](#/syntax/promise)). Promise có thể **thành công** (resolve) hoặc **bị từ chối** (reject = ném lỗi). `expect(promise).rejects` chờ promise đó và khẳng định nó **bị từ chối**; `.toThrow(x)` kiểm tra thêm nội dung lỗi.

## Cú pháp

```ts
await expect(promise).rejects.toThrow();                 // any error
await expect(promise).rejects.toThrow('exact part');     // message contains this text
await expect(promise).rejects.toThrow(/regex/);          // message matches this pattern
await expect(promise).resolves.toBe(value);              // the opposite: must succeed with value
```

Chú ý: truyền **promise** (gọi hàm, **không** `await`), và đặt `await` trước `expect`.

## Ví dụ

```ts
const load = page.getByRole('button', { name: 'Load details' });

// 1 s is shorter than the button stays disabled → the click must time out
await expect(load.click({ timeout: 1_000 })).rejects.toThrow(/Timeout 1000ms/);

// with the default actionTimeout (5 s) the click waits and succeeds
await load.click();
```

Một hàm tự viết phải báo lỗi rõ ràng:

```ts
await expect(publish('sales-orders', [order])).rejects.toThrow(/0 message\(s\) written to sales-orders/);
```

Thử ngay với một promise thuần JavaScript (mô phỏng điều `rejects` làm):

```ts try
async function publish(count: number): Promise<string> {
  if (count === 0) throw new Error('0 message(s) written to sales-orders');
  return 'run-1';
}

try {
  await publish(0);
  console.log('no error → rejects.toThrow would FAIL');
} catch (e) {
  const msg = (e as Error).message;
  console.log('rejected with:', msg);
  console.log('matches regex:', /0 message\(s\) written/.test(msg));  // true → toThrow(/.../) passes
}
```

## Lỗi hay gặp

- **`await` bên trong**: `expect(await load.click(...)).rejects…` — `await` làm lỗi nổ ra trước khi `expect` kịp bắt, test fail. Đưa thẳng promise: `expect(load.click(...))`.
- **Quên `await` trước `expect`**: test kết thúc trước khi kiểm tra; một lỗi "promise chưa được xử lý" có thể hiện ở test khác.
- **Truyền hàm thay vì promise**: `expect(() => load.click()).rejects` — `rejects` cần promise, không phải hàm.
- **Regex quên escape**: `(`, `)`, `.` trong thông báo lỗi phải viết `\(`, `\)`, `\.`.
- **`toThrow()` không có đối số** pass với **bất kỳ** lỗi nào, kể cả lỗi bạn không ngờ (sai locator). Thêm chuỗi/regex để chắc lỗi đúng là lỗi bạn mong đợi.
