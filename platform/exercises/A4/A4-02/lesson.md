# A4-02 — `async` / `await`: đọc một đơn hàng từ API giả

Bài trước bạn đã *tạo* Promise. Bây giờ là việc bạn sẽ làm hằng ngày: *chờ* một Promise và lấy giá trị của nó.

[A] **`await promise`** — "đợi Promise này xong, rồi cho tôi giá trị bên trong". Dòng code tiếp theo chỉ chạy khi Promise đã xong.

[A] **`async function`** — chỉ bên trong một hàm `async` mới được viết `await`. Hàm `async` luôn trả về Promise: `return x` bên trong hàm `async` nghĩa là "Promise này cho ra `x`".

```ts
async function waitAndGreet(name: string): Promise<string> {
  await delay(200);            // wait here...
  return `Hello ${name}`;      // ...then continue
}

const text = await waitAndGreet('Linh');   // 'Hello Linh'
```

Đây chính là lý do mọi lệnh Playwright đều có `await` phía trước: `await page.click(...)` = "click xong đã, rồi mới làm bước sau".

## API giả (data sandbox)

Để luyện mà không cần server thật, bộ công cụ có một API đơn hàng giả trong `@utils/sandbox` [C]:

```ts
import { createSandbox, type Sandbox } from '@utils/sandbox';

const api: Sandbox = createSandbox({ delayMs: 200 });   // every call takes 200 ms
const order = await api.fetchOrder('SO-1001');
// { id: 'SO-1001', material: 'MAT-100', quantity: 5, status: 'Open' }
```

Spec sẽ tạo `api` và truyền vào hàm của bạn, nên bạn không cần tự tạo.

## Đề bài

Viết `orderSummary(api, id)` trong `work.ts`:

1. `await api.fetchOrder(id)` để lấy đơn hàng;
2. tạo dòng tóm tắt `<id>: <quantity> x <material> (<status>)`, ví dụ `SO-1001: 5 x MAT-100 (Open)`;
3. in dòng đó ra bằng `console.log` (để thấy trong log của test);
4. trả về dòng đó.

## Kiểm tra ẩn

- Các đơn khác, với API chậm hơn (nên viết cứng kết quả sẽ không qua).
- Phải là `async function`, phải `await api.fetchOrder(...)`, không dùng `.then`.
- Dòng tóm tắt của SO-1001 phải xuất hiện trong output của test.
