---
id: kit-sandbox
title: createSandbox / fetchOrder — API đơn hàng giả để luyện async
cat: C
summary: '@utils/sandbox' tạo một API đơn hàng giả chạy ngay trong test (fetchOrder, updateStatus…), chậm và hỏng đúng như bạn cấu hình, để luyện Promise, async/await và retry mà không cần server.
related: async-await, promise, promise-all, try-catch-finally, error-instanceof, kit-restore-quietly
---

## Là gì

Muốn luyện `await`, `Promise.all` hay thử lại khi lỗi, bạn cần một thứ **chậm** và **đôi khi hỏng**, giống một server thật. **`createSandbox(options)`** tạo ra đúng thứ đó: một object có các hàm trả về **Promise** (lời hứa — giá trị sẽ có sau, xem [promise](#/syntax/promise)).

Không có gì ngẫu nhiên: độ chậm và lúc hỏng **chỉ** đến từ `options`. Bạn nói "chậm 200 ms", "hỏng 3 lần rồi mới được", hay "không bao giờ được" — và luôn nhận đúng như vậy, nên kết quả test lặp lại được.

Dữ liệu mặc định: `SO-1001` (Open) … `SO-1005` (Blocked).

## Cú pháp

```ts
import { createSandbox, type Order, type Sandbox } from '@utils/sandbox';

const api: Sandbox = createSandbox({ delayMs: 200, failTimes: 3 });

await api.fetchOrder(id: string): Promise<Order>              // { id, material, quantity, status }
await api.updateStatus(id: string, status: OrderStatus): Promise<Order>
await api.waitForLoginForm(form: 'username-first' | 'classic'): Promise<void>
api.calls        // every call so far: { method, id?, status?, at }
api.count('fetchOrder')
api.maxInFlight  // most calls running at the same time
api.peek(id)     // instant look, NOT part of the "API"
```

Các tuỳ chọn chính:

| Tuỳ chọn | Ý nghĩa | Mặc định |
|---|---|---|
| `delayMs` | mỗi lần gọi mất bao lâu; số, hoặc `{ 'SO-1002': 1000 }` theo id | 50 |
| `failTimes` | N lần `fetchOrder` đầu tiên bị lỗi (`Infinity` = không bao giờ được) | 0 |
| `failWith` | mã HTTP của các lỗi đó | 500 |
| `failingIds` | `fetchOrder` của các id này luôn lỗi, với mã cho trước | — |
| `failOn` | lần gọi thứ n bị lỗi, ví dụ `{ updateStatus: [2] }` | — |
| `orders` | danh sách đơn thay cho dữ liệu mặc định | 5 đơn |

## Bên trong — từng bước

1. Sao chép danh sách đơn vào một `Map` (mỗi sandbox có dữ liệu riêng — sửa ở test này không ảnh hưởng test khác).
2. Mỗi lần gọi: **ghi lại** (`calls`, `count`) rồi quyết định ngay lúc đó có lỗi không (theo `failTimes`, `failOn`, `failingIds`; id không tồn tại → 404).
3. `fetchOrder` **chụp dữ liệu lúc yêu cầu tới** (giống server thật), rồi chờ `delayMs` bằng `setTimeout` bọc trong Promise.
4. Trong lúc chờ, đếm là "đang bay" (`inFlight`), cập nhật `maxInFlight` — để kiểm tra bạn có thật sự chạy song song (`Promise.all`) không.
5. Hết giờ chờ: lỗi → `throw new SandboxError(status, method)` với thông điệp `HTTP 500 Internal Server Error` (chỉ nêu mã, không nêu đơn); được → trả về **bản sao** của đơn.
6. `waitForLoginForm(form)`: form khớp cấu hình → xong sau `loginDelayMs`; không khớp → Promise **không bao giờ xong** (để luyện `Promise.race`).

Mô phỏng nhỏ cùng ý tưởng (chạy được):

```ts try
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
function tinySandbox(failTimes: number) {
  let n = 0;
  return {
    async fetchOrder(id: string) {
      n += 1;
      const fails = n <= failTimes;
      await wait(20);
      if (fails) throw new Error('HTTP 500 Internal Server Error');
      return { id, status: 'Open' };
    },
  };
}

const api = tinySandbox(2);
for (let attempt = 1; attempt <= 3; attempt += 1) {
  try {
    console.log('attempt', attempt, await api.fetchOrder('SO-1001'));
    break;
  } catch (e) {
    console.log('attempt', attempt, 'failed:', (e as Error).message);
  }
}
```

## Ví dụ

```ts
import { createSandbox } from '@utils/sandbox';

test('reads three orders in parallel', async () => {
  const api = createSandbox({ delayMs: 200 });
  const started = Date.now();
  const orders = await Promise.all(['SO-1001', 'SO-1002', 'SO-1003'].map((id) => api.fetchOrder(id)));
  expect(orders.map((o) => o.status)).toEqual(['Open', 'Confirmed', 'In Transit']);
  expect(api.maxInFlight, 'the three calls did not run at the same time').toBe(3);
  expect(Date.now() - started).toBeLessThan(500);
});

test('a missing order is a 404', async () => {
  const api = createSandbox();
  await expect(api.fetchOrder('SO-9999')).rejects.toThrow('HTTP 404');
});
```

## Lỗi hay gặp

- **Quên `await`**: `const order = api.fetchOrder('SO-1001')` → `order` là một Promise, `order.status` là `undefined`. Viết `await api.fetchOrder(...)`.
- **Gọi tuần tự trong `for` khi muốn song song**: `maxInFlight` vẫn là 1. Dùng [Promise.all](#/syntax/promise-all).
- **Dùng `peek` như API**: `peek` là "nhìn trộm" tức thời để kiểm tra kết quả, không chậm, không lỗi — đừng dùng nó thay cho `fetchOrder` trong code đang được test.
- **Mong thông điệp lỗi nêu id đơn**: nó chỉ có `HTTP <mã> <tên>`. Muốn biết đơn nào, tự thêm vào thông điệp của bạn.
- **Chờ `waitForLoginForm` của form không xuất hiện** mà không có giới hạn → test treo tới hết timeout. Kết hợp với [Promise.race](#/syntax/promise-race).
