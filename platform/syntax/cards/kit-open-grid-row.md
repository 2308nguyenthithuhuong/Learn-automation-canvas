---
id: kit-open-grid-row
title: openGridRow(page, scope, row) / openFirstRow — double-click một hàng canvas và chờ details panel nhận nó
cat: C
summary: Tính toạ độ hàng từ boundingBox của canvas (hàng cao CANVAS_ROW_HEIGHT = 25 px), double-click, rồi chờ tiêu đề details panel thôi là "Please select a row"; cả khối được thử lại vì canvas hiện ra trước khi vẽ xong.
related: canvas-coordinates, canvas-retry-late-paint, canvas-verify-dom, kit-details-panel, kit-row-detail-value, kit-wait-for-grid-body, kit-panel-when, pw-bounding-box, pw-mouse, pw-to-pass, pw-expect-poll
---

## Là gì

Hàng của grid canvas **không phải phần tử HTML** — chỉ là pixel. Không có locator nào trỏ được vào "hàng 3". Cái duy nhất ta nắm được là **vị trí chuột**: lấy khung của canvas, tính điểm giữa hàng, double-click ở đó. App mở hàng đó trong **details panel** — phần DOM thật duy nhất mang giá trị của hàng.

- **`openGridRow(page, scope, row)`** — mở hàng thứ `row` (**đếm từ 0**, tính từ mép trên canvas) của grid `scope`.
- **`openFirstRow(page, scope)`** — `openGridRow(page, scope, 0)`.
- **`CANVAS_ROW_HEIGHT = 25`** — chiều cao một hàng tính bằng CSS pixel. Con số này **đo được** trên app, không khai báo ở đâu trong DOM.

## Cú pháp

```ts
import { CANVAS_ROW_HEIGHT, openFirstRow, openGridRow } from '@utils/grid';

openGridRow(page: Page, scope: Locator, row = 0): Promise<void>
openFirstRow(page: Page, scope: Locator): Promise<void>

await openGridRow(page, widget(page, 'SO'), 3);   // the 4th row
```

## Bên trong — từng bước

1. `canvas = scope.locator('canvas').first()`.
2. Mọi thứ dưới đây nằm trong `expect(async () => { … }).toPass({ timeout: 30_000 })` ([toPass](#/syntax/pw-to-pass)) — hỏng ở đâu thì **làm lại cả khối**.
3. `waitForGridBody(scope, 10_000)` ([waitForGridBody](#/syntax/kit-wait-for-grid-body)); `false` → ném `the grid is empty — no row to open`.
4. `box = await canvas.boundingBox()` ([boundingBox](#/syntax/pw-bounding-box)); `null` → ném `the grid canvas has no bounding box`.
5. `page.mouse.dblclick(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT)` ([mouse](#/syntax/pw-mouse)): 120 px từ mép trái rơi vào cột đầu; 15 px là giữa hàng 0.
6. [expect.poll](#/syntax/pw-expect-poll) chữ của tiêu đề panel (`detailsPanelSubject`) trong 3 s tới khi khớp `/^(?!please select)./i` — tức là **không còn** "Please select a row".
7. Bất kỳ bước nào ném → `toPass` chờ rồi thử lại từ bước 3, cho tới 30 s.

```ts try
const CANVAS_ROW_HEIGHT = 25;
const box = { x: 40, y: 180, width: 900, height: 200 };
for (const row of [0, 1, 3, 7]) {
  console.log(`row ${row}: dblclick at (${box.x + 120}, ${box.y + 15 + row * CANVAS_ROW_HEIGHT})`);
}
const subjectOpened = (text: string) => /^(?!please select)./i.test(text.trim());
console.log(subjectOpened('Please select a row'), subjectOpened('SO-10004'), subjectOpened(''));   // false true false
```

## Bản tự viết (bài luyện)

```ts
async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    await expect(scope.locator('.data-table__skeleton'), 'the grid is still loading').toHaveCount(0, { timeout: 1_000 });
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box — the widget has not painted');
    await page.mouse.dblclick(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT);
    await expect.poll(async () => ((await detailsPanelSubject(page).textContent()) ?? '').trim(), {
      message: `the details panel never named a row after double-clicking row ${row}`,
      timeout: 1_000,
    }).toMatch(/^(?!please select|loading)./i);
  }).toPass({ timeout: 20_000 });
}
```

## Ví dụ

Mở rồi **kiểm chứng qua DOM** là đúng hàng (web-first, vì panel có thể còn "Loading…" lúc helper trả về):

```ts
const grid = widget(page, 'SO');
await openGridRow(page, grid, 3);
await expect(detailsPanelSubject(page), 'row 3 should be SO-10004').toHaveText('SO-10004');
expect(await rowDetailValue(page, 'Active Stage'), 'SO-10004 stage').toBe('In Transit');
```

**Mở lại ở mỗi vòng** — panel không bao giờ tự làm mới, nên muốn thấy giá trị mới phải mở lại hàng trong mỗi lần thử:

```ts
await expect(async () => {
  await openFirstRow(page, grid);
  expect(await rowDetailValue(page, 'Is Prioritized'), 'SO-10001 is not prioritized yet').toBe('Yes');
}).toPass({ timeout: 30_000, intervals: [1_000] });
```

(Đó chính là việc [panelWhen](#/syntax/kit-panel-when) và [stateWhen](#/syntax/kit-state-when) đóng gói.)

## Bẫy nó chặn giúp bạn

- **Canvas hiện trước khi vẽ**: double-click đầu tiên rơi vào canvas trống → không có gì mở. Thử lại cả khối, không chỉ chờ.
- **Panel không đổi = click trượt**: kiểm tra tiêu đề panel, không tin vào việc "đã click".
- **Grid rỗng**: lỗi nói thẳng "no row to open" thay vì 30 s click vào khoảng trống.

## Lỗi hay gặp

- **Đếm hàng từ 1**: hàng đầu tiên là `0`. `openGridRow(page, grid, 1)` mở hàng **thứ hai**.
- **Kết luận đúng hàng chỉ vì helper trả về**: nó chỉ chứng minh panel đã nhận **một** hàng. Kiểm tra key: `expect(detailsPanelSubject(page)).toHaveText('SO-10004')`.
- **Hàng ngoài 8 hàng đang hiển thị**: canvas chỉ thấy 8 hàng (200 px). Hàng 9 trở đi nằm dưới mép — thu hẹp bằng bộ lọc ([narrowToRow](#/syntax/kit-narrow-to-row)) thay vì cuộn và đoán.
- **`deviceScaleFactor` khác 1**: toạ độ bị lệch hàng. Xem [deviceScaleFactor](#/syntax/canvas-device-scale-factor).
- **Mong panel tự cập nhật sau một action**: không bao giờ. Mở lại hàng.
