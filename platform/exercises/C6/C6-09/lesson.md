# C6-09 — Ngân sách thời gian: `test.setTimeout` phải lớn hơn tổng các lần chờ bên trong

Mỗi lần chờ trong spec có **ngân sách** (budget) riêng: `findSeededOrder` chờ tối đa 90 s, `stateWhen` 60 s, `holdsFor` đúng bằng cửa sổ của nó… Bản thân test cũng có ngân sách: [B] `test.setTimeout(ms)` (mặc định ở đây là 30 s).

Các lần chờ chạy **nối tiếp**, nên quy ước là:

```
test.setTimeout  ≥  tổng ngân sách các lần chờ bên trong  +  phần dư (đăng nhập, điều hướng, dọn dẹp)
```

Nếu vi phạm, khi một lần chờ kéo dài, **Playwright cắt ngang cả test** trước khi lần chờ đó kịp báo lỗi của nó:

- thông điệp chỉ còn `Test timeout of 20000ms exceeded.` — không nói đang chờ gì (trong báo cáo phân loại lỗi, đây là nhóm **timeout-budget**);
- khối `finally` có thể không kịp chạy hết → bộ lọc dùng chung **không được trả lại**.

Cách viết dễ kiểm tra nhất: gom ngân sách vào một chỗ và **cộng** chúng lại.

```ts
const BUDGET = { find: patience(60_000), ready: patience(30_000), hold: 5_000 };

test('...', async ({ page }) => {
  test.setTimeout(BUDGET.find + BUDGET.ready + BUDGET.hold + 30_000);   // + đăng nhập, dọn dẹp
  // ...
  await findSeededOrder(page, { ..., timeout: BUDGET.find });
  await stateWhen(page, grid, ready, what, BUDGET.ready);
  await holdsFor(page, BUDGET.hold, check);
});
```

[C] `patience(ms)` (trong `@env`) trả về `ms` khi chạy thật, và giới hạn ở 20 s khi đặt `E2E_FAST=1` lúc đang phát triển spec.

## Đề bài

Ở bài này đơn mất khoảng **25 giây** mới hiện trên grid. Chạy starter trước: nó fail với `Test timeout of 20000ms exceeded`, dù `findSeededOrder` được phép chờ 60 s.

1. Thay `test.setTimeout(20_000)` bằng **tổng** các ngân sách trong `BUDGET` cộng phần dư 30 s.
2. Không đổi các ngân sách bên trong.

## Kiểm tra ẩn

- Bộ lọc dùng chung được trả lại (nghĩa là test không bị cắt ngang trước `finally`).
- Luật: `test.setTimeout(...)` được tính bằng phép cộng từ `BUDGET`, `findSeededOrder` dùng `BUDGET.find`.
- Trả lời các câu hỏi trắc nghiệm.
