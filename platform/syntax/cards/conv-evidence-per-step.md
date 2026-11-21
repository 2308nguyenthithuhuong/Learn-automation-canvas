---
id: conv-evidence-per-step
title: Quy ước — bằng chứng cho từng step: test.step + attachStepShot(page, stepId, name)
cat: C
summary: Mỗi step của test case là một test.step kết thúc bằng attachStepShot với id của step, đặt tên ảnh 'step-<id> — <tên>' để reporter gửi ảnh lên đúng step.
related: kit-attach-step-shot, pw-step, pw-test-info, pw-screenshot-trace, conv-case-tags, regexp-patterns
---

## Là gì

Kết quả "passed" thôi chưa đủ cho một test case: người duyệt muốn **thấy** từng step đã xảy ra như mô tả. Quy ước:

1. Mỗi step của test case là một [`test.step('step <id> — …', …)`](#/syntax/pw-step): báo cáo cho thấy step nào chạy, mất bao lâu, fail ở đâu.
2. Mỗi step kết thúc bằng [`attachStepShot(page, <id>, '<name>')`](#/syntax/kit-attach-step-shot): chụp màn hình và đính vào kết quả test với tên **`step-<id> — <name>`** (dấu gạch dài `—`).
3. Reporter nhận ra tên đó bằng regex `/^step-(\d+) — /` và gửi ảnh lên **đúng step id** của case ([conv-case-tags](#/syntax/conv-case-tags)).

Chụp ở **thời điểm chứng minh**: khi màn hình đang hiện đúng điều step khẳng định (panel đã mở, tab Alerts đang chọn, nhóm "Supply" đã mở ra).

## Cú pháp

```ts
await test.step('step <id> — <what the step proves>', async () => {
  // actions + assertions of the step
  await attachStepShot(page, <id>, '<short name>');
});
```

## Ví dụ

```ts
await test.step('step 3 — the system links the purchase order and NO-SUPPLY goes away', async () => {
  const state = await stateWhen(page, grid, (s) => s.values['Linked Purchase Order'] === PO && !has('NO-SUPPLY')(s.alerts), `${SO} is not linked yet`, BUDGET.link);
  expectNoAlert(state.alerts, ['NO-SUPPLY'], SO);
  await openDetailsTab(page, 'Details');
  await expandRowDetailSections(page);            // the link field sits in a collapsed section: open it for the picture
  await attachStepShot(page, 3, 'linked purchase order');
});
```

Reporter xếp bằng chứng theo step (chạy được):

```ts try
const attachments = ['step-3 — grid opened', 'trace', 'step-12 — panel opened', 'step-12 — alerts tab', 'screenshot'];
const steps = ['3', '5', '12'];                       // from @steps:3,5,12
const byStep: Record<string, string[]> = Object.fromEntries(steps.map((s) => [s, []]));
for (const name of attachments) {
  const m = /^step-(\d+) — /.exec(name);              // \d+ : ids can have several digits
  if (m && m[1] in byStep) byStep[m[1]].push(name);
}
console.log(byStep);   // step 5 has no evidence: worth reporting too
```

## Lỗi hay gặp

- **Dùng số thứ tự thay cho id** (`attachStepShot(page, 2, …)` cho step id 8) → ảnh lên sai step.
- **Chụp trước khi điều cần chứng minh hiện ra** (ngay sau cú bấm, panel còn `Loading…`) → ảnh không chứng minh gì. Chụp **sau** assertion.
- **Tự đặt tên bằng `page.screenshot` + `testInfo.attach('step 3', …)`** → sai định dạng tên, reporter không nhận ra. Dùng helper.
- **Một step không có ảnh** → reporter báo step đó thiếu bằng chứng. Mỗi step một ảnh (hoặc hơn).
- **Ảnh của một trường nằm trong nhóm đang đóng** → ảnh không thấy giá trị. Mở nhóm trước khi chụp (`expandRowDetailSections`).
