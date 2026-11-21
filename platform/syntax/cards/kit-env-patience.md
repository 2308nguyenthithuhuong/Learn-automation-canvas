---
id: kit-env-patience
title: ENVIRONMENT, FAST, patience(ms) — sự thật về môi trường từ '@env'
cat: C
summary: '@env' cho biết spec đang chạy ở môi trường nào (ENVIRONMENT), có đang ở chế độ phát triển nhanh không (FAST), và patience(ms) trả ngân sách chờ — đầy đủ khi chạy thật, bị giới hạn 20 s khi E2E_FAST=1.
related: kit-automated-on, conv-timeout-budget, pw-timeouts, pw-set-timeout, nullish-coalescing, ternary
---

## Là gì

File `env.ts` (import qua bí danh `@env`) gom các **sự thật về môi trường chạy** vào một chỗ, thay vì mỗi spec tự đọc `process.env`:

| Tên | Kiểu | Ý nghĩa |
|---|---|---|
| `ENVIRONMENT` | `string` | Môi trường đích: `process.env.E2E_ENV`, mặc định `'practice-test'`, luôn viết thường |
| `FAST` | `boolean` | `true` khi chạy với `E2E_FAST=1` — chế độ "đang viết spec, đừng bắt tôi chờ lâu" |
| `patience(ms)` | hàm | Ngân sách cho một lần chờ dài: `ms` bình thường, tối đa `20_000` khi `FAST` |

**Vì sao cần `patience`**: một spec chờ đơn hàng được tạo có thể cần 90 giây khi chạy thật. Lúc bạn đang viết và sửa spec trên dữ liệu đã có sẵn, chờ 90 giây mỗi lần fail là lãng phí. `patience(90_000)` cho 90 s khi chạy thật, 20 s ở chế độ nhanh — **một** chỗ điều chỉnh cho mọi lần chờ dài.

## Cú pháp

```ts
import { ENVIRONMENT, FAST, patience } from '@env';

patience(ms: number): number

await expect(locator).toBeVisible({ timeout: patience(30_000) });
test.setTimeout(patience(90_000) + patience(60_000) + 30_000);
```

## Bên trong — từng bước

```ts
export const ENVIRONMENT = (process.env.E2E_ENV ?? 'practice-test').toLowerCase();   // 1
export const FAST = process.env.E2E_FAST === '1';                                     // 2
const FAST_CAP_MS = 20_000;
export function patience(ms: number): number {
  return FAST ? Math.min(ms, FAST_CAP_MS) : ms;                                       // 3
}
```

1. `??` ([nullish coalescing](#/syntax/nullish-coalescing)) lấy mặc định khi biến môi trường không có; `.toLowerCase()` để `PRACTICE-TEST` và `practice-test` là một.
2. Chỉ đúng chuỗi `'1'` mới bật chế độ nhanh.
3. Toán tử ba ngôi ([ternary](#/syntax/ternary)): nhanh → lấy số nhỏ hơn giữa `ms` và 20 000.

```ts try
const FAST_CAP_MS = 20_000;
const patienceFor = (fast: boolean) => (ms: number) => (fast ? Math.min(ms, FAST_CAP_MS) : ms);

for (const fast of [false, true]) {
  const patience = patienceFor(fast);
  console.log(`FAST=${fast}:`, patience(90_000), patience(60_000), patience(5_000));
}
// FAST=false: 90000 60000 5000
// FAST=true:  20000 20000 5000   ← short waits are never cut
```

## Ví dụ

```ts
import { patience } from '@env';

const BUDGET = { find: patience(90_000), link: patience(60_000), hold: 20_000 };

test('the order gets linked', async ({ page }) => {
  // the test budget is the SUM of the inner waits + sign-in and cleanup
  test.setTimeout(BUDGET.find + BUDGET.link + BUDGET.hold + 60_000);
  await openAuthenticatedApp(page);
  const { grid, restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO, timeout: BUDGET.find });
  // ...
});
```

## Bẫy nó chặn giúp bạn

- **Chờ 90 s cho mỗi lần thử khi đang phát triển**: `E2E_FAST=1` cắt còn 20 s mà không sửa một dòng spec.
- **Mỗi spec tự đọc `process.env` một kiểu**: tên biến sai chính tả, quên viết thường… Gom về `@env` thì chỉ sai được ở một chỗ.

## Lỗi hay gặp

- **Bọc mọi timeout bằng `patience`**: không cần cho lần chờ ngắn (vài giây) — chúng không bị cắt đằng nào cũng vậy. Dùng cho lần chờ **dài** do spec sở hữu (chờ seed, chờ liên kết…).
- **`test.setTimeout` không cộng cùng các `patience`**: nếu bên trong chờ `patience(90_000)` mà test chỉ có 60 s, test bị cắt ngang trước khi lần chờ hết ngân sách. Xem [ngân sách thời gian](#/syntax/conv-timeout-budget).
- **Kết luận từ một lần chạy FAST**: lần chờ bị cắt nên có thể đỏ oan. Bằng chứng cuối cùng phải là một lần chạy đầy đủ.
- **So `ENVIRONMENT` với chữ hoa** (`'Practice-Test'`) → không bao giờ bằng, vì giá trị đã được viết thường.
