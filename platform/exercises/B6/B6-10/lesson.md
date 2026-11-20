# B6-10 — Tổng hợp: fixture, step, tag, bằng chứng và `significant()`

Bài cuối module ghép mọi thứ của B6 lại thành hình dạng của một spec doanh nghiệp thật:

- một file `fixtures.ts` export `test` (có fixture `problems`), `expect`, `significant`, `attachStepShot`;
- spec import từ đó, chia **step** theo test case, gắn **tag**, chụp **bằng chứng** ở bước quan trọng;
- **cuối mỗi test** kiểm tra `significant(problems.*)`: trang không được có lỗi đáng kể nào.

> **Điều chỉnh cho nền tảng:** bạn chỉ sửa được một file, nên phần "fixtures.ts" nằm ở **nửa trên của spec** (có đánh dấu). Trong bộ test thật, nửa trên đó là một file riêng và spec chỉ có `import { test, expect, significant, attachStepShot } from '@fixtures'` — đúng như kit của nền tảng đang làm.

## Nhắc lại

| Mảnh | Bài |
|---|---|
| [B] `test.describe(title, { tag: '@smoke' }, fn)` | B6-01 |
| [B] `const x = await test.step('Step n — ...', async () => { ...; return x; })` | B6-02 |
| [B] `test.info().outputPath()` + `test.info().attach()` | B6-05 |
| [B] `base.extend<{ problems: Problems }>(...)` | B6-06 |
| [C] danh sách `IGNORED` + `significant()` | B6-08 |

Hàm `settled(problems)` có sẵn: nó chờ tới khi trang đã "phàn nàn" xong những lời quen thuộc (request hỏng và dòng console đi kèm), để bước kiểm tra cuối không chạy quá sớm.

## Đề bài

Bài chạy với bộ lọc `--grep @smoke`, và bảng đơn bị **xáo thứ tự** mỗi lần tải.

1. Hoàn thành nửa trên: `IGNORED` (mọi noise đã biết của Noisy page, regex hẹp có comment), `significant`, fixture `problems`, `attachStepShot`.
2. Test `a normal visit has no significant problems`, có 3 step:
   - `Step 1 — open the noisy page`;
   - `Step 2 — open the first order`: đọc mã đơn hàng đầu, mở nó, kiểm tra panel, chụp bằng chứng `attachStepShot(page, 2, 'order opened')`, **trả về** mã đơn;
   - `Step 3 — no significant problems`: cả ba danh sách sau khi lọc đều rỗng.
3. Test `a real error is not hidden by the noise list`: mở `/?consoleError=true&pageError=true`. Sau khi lọc, console phải còn **đúng** lỗi thật và page error phải còn **đúng** lỗi crash. Test này chứng minh danh sách noise không nuốt mất lỗi thật.
4. Cả hai test nằm trong `test.describe('noisy page health', { tag: '@smoke' }, ...)`.

Bài cuối module: phải pass **2 lần liên tiếp**.

## Kiểm tra ẩn

- Đúng 2 test `@smoke` chạy, đúng tiêu đề.
- Có ảnh `step-2 — order opened`; đơn ở hàng đầu đã được mở; trang đã được mở ở chế độ có lỗi thật.
- Luật: tự viết `extend`, `significant`, `attachStepShot`; có step trả về giá trị; có tag `@smoke`; không import `@fixtures`; không chờ cứng; không viết cứng mã đơn; không có regex `/.*/`.
