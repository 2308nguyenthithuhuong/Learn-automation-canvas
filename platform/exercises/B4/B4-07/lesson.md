# B4-07 — Thông điệp lỗi: `expect(x, 'vì sao')`

Mọi `expect` đều nhận được **tham số thứ hai**: một thông điệp. Khi assertion fail, thông điệp này đứng đầu báo cáo:

```ts
await expect(plant, 'the order is fulfilled from the wrong plant').toHaveText('A310');   // [B]
```

```
Error: the order is fulfilled from the wrong plant

expect(locator).toHaveText(expected) failed
Expected: "A310"
Received: "A301"
```

## Thông điệp tốt nói điều log **không** nói

Playwright đã in sẵn `Expected` và `Received`. Thông điệp `'plant should be A310'` chỉ lặp lại chúng. Thông điệp có ích trả lời: **nếu dòng này fail thì điều gì hỏng, và có thể vì sao?**

| Kém | Tốt |
|---|---|
| `'header ok'` | `'the panel opened on another order than the one under test'` |
| `'tabs count'` | `'the panel did not finish loading, or a tab was added or removed'` |
| `'plant'` | `'the order is fulfilled from the wrong plant'` |

Trong các bộ test doanh nghiệp thật, assertion cuối spec thường được viết kiểu `expect(significant(problems.pageErrors), 'page errors').toEqual([])`: người đọc báo cáo biết ngay đây là lỗi của trang chứ không phải của dữ liệu.

## Đề bài

Starter có 3 assertion **không có** thông điệp. Thêm thông điệp cho cả ba, mỗi thông điệp nói **điều gì hỏng** khi assertion fail:

1. mã đơn ở header là `SO-10042`;
2. panel có 7 tab;
3. ô `Plant` là `A310`.

Muốn xem thông điệp hiện ra thế nào, hãy tạm sửa `A310` thành `A311`, chạy, đọc log, rồi sửa lại.

## Kiểm tra ẩn

- Luật: **mọi** `expect(...)` trong file đều có tham số thứ hai, và có ít nhất 3 assertion như vậy.
