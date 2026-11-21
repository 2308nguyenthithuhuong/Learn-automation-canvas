---
id: canvas-coordinates
title: Toạ độ hàng trên canvas — boundingBox() + 25 px mỗi hàng
cat: C
summary: Hàng của một grid vẽ trên canvas không có locator; bạn tính điểm bấm từ khung của canvas, x = box.x + 120 và y = box.y + 15 + row * 25.
related: pw-bounding-box, pw-mouse, kit-open-grid-row, canvas-verify-dom, canvas-retry-late-paint, canvas-device-scale-factor
---

## Là gì

Nhiều grid doanh nghiệp **vẽ** dữ liệu lên một thẻ `<canvas>` (khung vẽ) để hiển thị hàng nghìn dòng cho nhanh. Với trình duyệt, canvas chỉ là **một bức ảnh**: bên trong không có phần tử HTML nào cho từng hàng, từng ô. Vì vậy `page.getByText('SO-10001')` **không bao giờ** tìm thấy một đơn hàng nằm trong grid.

Thứ duy nhất bạn nắm được là **vị trí con trỏ chuột**. Cách làm:

1. Hỏi trình duyệt canvas đang nằm ở đâu: [`boundingBox()`](#/syntax/pw-bounding-box) trả về `{ x, y, width, height }`.
2. Tính toạ độ của hàng muốn bấm bằng một công thức.
3. Bấm bằng [`page.mouse`](#/syntax/pw-mouse) tại điểm đó.

| Phần của grid | Là gì | Locator tìm được? |
|---|---|---|
| Tiêu đề cột `table.table-header th` | HTML thật, nằm **trên** canvas | Có |
| Các hàng, các ô | Pixel trên `.canvas-sheet canvas` | Không |
| Details panel (mở bằng double-click) | HTML thật | Có |

## Cú pháp

```ts
const ROW_HEIGHT = 25;                          // CANVAS_ROW_HEIGHT trong @utils/grid
const box = await canvas.boundingBox();         // { x, y, width, height } | null
if (!box) throw new Error('the grid canvas has no bounding box — the widget did not render');

const x = box.x + 120;                          // 120 px từ mép trái: trong cột đầu tiên
const y = box.y + 15 + row * ROW_HEIGHT;        // 15 px: khoảng giữa hàng 0; row đếm từ 0
await page.mouse.dblclick(x, y);
```

## Các con số đến từ đâu

| Số | Ý nghĩa | Nguồn |
|---|---|---|
| `25` | chiều cao một hàng, CSS pixel | **đo** trên app (không có trong DOM), lưu thành hằng `CANVAS_ROW_HEIGHT` |
| `15` | từ mép trên canvas tới **giữa** hàng 0 (khoảng một nửa hàng, hơi lệch xuống) | đo |
| `120` | rơi vào cột đầu tiên (cột rộng 140 px), tránh đúng mép | đo |
| `8` | số hàng nhìn thấy (canvas cao 200 px = 8 × 25) | `box.height / 25` |

Tiêu đề cột là bảng HTML **phía trên** canvas, nên mép trên canvas chính là hàng dữ liệu đầu tiên.

## Ví dụ — thử tính toạ độ

```ts try
const box = { x: 40, y: 180, width: 700, height: 200 };
const ROW_HEIGHT = 25;

const rowPoint = (row: number) => ({ x: box.x + 120, y: box.y + 15 + row * ROW_HEIGHT });
for (const row of [0, 1, 7]) console.log(`row ${row}:`, rowPoint(row));

// Ngược lại: một điểm y đang nằm trên hàng nào?
const rowAt = (y: number) => Math.floor((y - box.y) / ROW_HEIGHT);
console.log(rowAt(195), rowAt(260), rowAt(379));   // 0 3 7

// Hàng 8 nằm NGOÀI canvas (chỉ có 8 hàng nhìn thấy: 0..7) → phải cuộn trước
console.log('row 8 visible?', rowPoint(8).y < box.y + box.height);   // false
```

Trong spec:

```ts
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

const canvas = page.locator('.canvas-sheet canvas');
await expect(canvas, 'the grid never drew its canvas').toBeVisible();
const box = await canvas.boundingBox();
if (!box) throw new Error('the grid canvas has no bounding box');
await page.mouse.dblclick(box.x + 120, box.y + 15 + 2 * CANVAS_ROW_HEIGHT);   // row 2
await expect(page.locator('.details-panel__header > span')).toHaveText('SO-10003');
```

## Khi nào dùng / khi nào không

- **Dùng** để mở một hàng (double-click), mở context menu (chuột phải, `{ button: 'right' }`), cuộn canvas (`mouse.move` lên canvas rồi `mouse.wheel`).
- **Không dùng** để *đọc* giá trị ô: pixel không đọc được thành chữ. Đọc qua details panel ([canvas-details-panel-only-dom](#/syntax/canvas-details-panel-only-dom)) hoặc qua feed ([canvas-feed-projection](#/syntax/canvas-feed-projection)).
- Trong spec thật, gọi [`openGridRow`](#/syntax/kit-open-grid-row): helper làm đúng công thức này, kèm chờ và thử lại.

## Lỗi hay gặp

- **`canvas.dblclick()` không có toạ độ**: Playwright bấm vào **tâm** canvas (khoảng 100 px từ mép trên = hàng 4). Grid ít dữ liệu → bấm vào chỗ trống; grid nhiều dữ liệu → mở **sai hàng** mà vẫn pass. Luôn tính toạ độ.
- **Đếm hàng từ 1**: `row` đếm từ **0**. "Hàng thứ 3" trên màn hình là `row = 2`.
- **Bấm đúng `box.y`**: đó là mép trên, chạm đường kẻ giữa tiêu đề và hàng 0. Cộng `15` để vào giữa hàng.
- **Không kiểm tra `null`**: canvas chưa hiển thị → `boundingBox()` trả `null` → *Cannot read properties of null*.
- **Đo một lần, bấm nhiều lần sau khi trang đổi bố cục**: đo lại `boundingBox()` ngay trước mỗi cú bấm.
- **Tin cú bấm mà không kiểm tra**: không có phần tử nào "được bấm". Phải [xác minh qua DOM](#/syntax/canvas-verify-dom).
- **Chạy ở tỉ lệ màn hình khác 1**: hàng không còn cao 25 px. Xem [canvas-device-scale-factor](#/syntax/canvas-device-scale-factor).
