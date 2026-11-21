---
id: conv-timeout-budget
title: Quy ước — test.setTimeout lớn hơn tổng các lần chờ bên trong
cat: C
summary: Ngân sách của test phải lớn hơn tổng mọi timeout bên trong cộng thời gian đăng nhập và dọn dẹp; nếu không, test bị cắt ngang giữa chừng với "Test timeout exceeded" thay vì thông báo nêu nguyên nhân.
related: pw-set-timeout, pw-timeouts, kit-env-patience, conv-failure-messages, conv-triage-buckets, conv-cleanup-finally
---

## Là gì

Mỗi test Playwright có một **ngân sách thời gian** (mặc định 30 s, đổi bằng [`test.setTimeout(ms)`](#/syntax/pw-set-timeout)). Bên trong, từng lần chờ cũng có timeout riêng: `findSeededOrder` 90 s, `stateWhen` 60 s, `toPass({ timeout: 30_000 })`…

Nếu tổng các lần chờ **lớn hơn** ngân sách của test, test bị cắt ngang khi một lần chờ còn đang đếm. Kết quả:

- Báo cáo ghi *Test timeout of 30000ms exceeded* (nhóm `timeout-budget`) thay vì message nêu nguyên nhân của lần chờ đó ("SO-10004 is not linked yet").
- Khối `finally` cũng bị cắt → bộ lọc dùng chung **không được trả lại**.

Quy ước:

- `test.setTimeout(...)` ≥ **tổng** các timeout bên trong (những lần chờ nối tiếp nhau) **+ 30 s** cho đăng nhập, mở dashboard và dọn dẹp.
- Viết dưới dạng **tổng các con số có tên**, để người đọc (và công cụ kiểm tra) cộng được.
- Bọc các lần chờ dài bằng [`patience(ms)`](#/syntax/kit-env-patience), ở cả hai chỗ: chỗ chờ và chỗ cộng ngân sách.

## Cú pháp

```ts
const BUDGET = { find: patience(90_000), link: patience(60_000), hold: 20_000 };

test('...', async ({ page }) => {
  // Every wait below, in sequence, plus sign-in, the action and cleanup.
  test.setTimeout(BUDGET.find + BUDGET.link + BUDGET.hold + 30_000);
  // ... findSeededOrder(..., { timeout: BUDGET.find }), stateWhen(..., BUDGET.link), holdsFor(page, BUDGET.hold, ...)
});
```

## Ví dụ — tính ngân sách

```ts try
const waits = [
  { what: 'find the seeded order', ms: 90_000 },
  { what: 'linked to its purchase order', ms: 60_000 },
  { what: 'In Transit after the goods issue', ms: 30_000 },
  { what: 'NO-SUPPLY stays away', ms: 20_000 },
];
const OVERHEAD = 30_000;   // sign-in, dashboard, cleanup
const sum = waits.reduce((total, w) => total + w.ms, 0);
console.log('inner waits:', sum / 1000, 's → setTimeout at least', (sum + OVERHEAD) / 1000, 's');

const declared = 120_000;
console.log(declared >= sum + OVERHEAD ? 'budget ok' : `budget too small by ${(sum + OVERHEAD - declared) / 1000} s`);
```

## Lỗi hay gặp

- **Không gọi `setTimeout`** trong test có lần chờ 90 s → luôn bị cắt ở 30 s.
- **Viết một con số "tròn"** (`test.setTimeout(120_000)`) → sau khi ai đó thêm một bước 60 s, không ai nhớ cập nhật. Viết tổng có tên.
- **Ngân sách bằng đúng tổng**, không có phần dư → đăng nhập chậm một chút là bị cắt. Cộng thêm 30 s.
- **Dùng `patience()` ở chỗ chờ nhưng không ở ngân sách** (hoặc ngược lại) → ở chế độ nhanh hai bên lệch nhau.
- **Tăng ngân sách để "chữa" một test chậm** mà không hiểu vì sao chậm → che một bug. Tìm lần chờ không kết thúc.
- **Gọi `setTimeout` ở cuối test** → không có tác dụng với phần đã chạy. Gọi ở **dòng đầu** của test.
