# 01 — Phân tích framework tham chiếu (bản public)

> **Phase 1.** Đã được duyệt ở Checkpoint 1.
>
> Chương trình học được thiết kế dựa trên một bộ test E2E doanh nghiệp có thật (Playwright + TypeScript), kiểm thử một ứng dụng web quản lý đơn hàng dùng nhiều **canvas grid**. Bản phân tích đầy đủ, có code và vị trí file thật, chỉ lưu nội bộ trên máy học và **không publish**. Tài liệu này chỉ giữ phần mô tả: kiến trúc, luồng chạy, các kỹ thuật, và những gì người mới cần học. Các ví dụ code bên dưới là code của chính dự án này (`platform/practice-kit/`), viết lại theo cùng tinh thần.

---

## 1. Bức tranh tổng thể

| Đặc điểm | Mô tả |
|---|---|
| Công cụ | `@playwright/test` + TypeScript ở chế độ `strict`, chạy thẳng không cần build; quản lý gói bằng pnpm |
| Quy mô | Vài trăm spec, chia theo tính năng; mỗi tính năng có 3 nhóm *smoke / regression / iteration* |
| Chạy | **1 worker, tuần tự.** Cả bộ test dùng chung một phiên đăng nhập SSO, chạy song song sẽ tranh nhau |
| Thiết kế helper | **Không dùng Page Object class.** Dùng các hàm `async` export ra, nhận `page` và một `Locator` phạm vi (scope) |
| Test id | App **không có `data-testid`**. Locator bám vào tên component, class CSS kiểu BEM, ARIA role, và regex có neo `^…$` |
| Dữ liệu test | Tạo bằng cách **gửi message vào hàng đợi** (message queue). Dữ liệu xuất hiện trên UI sau vài phút, vì vậy khắp nơi có retry dài |
| Báo cáo | Mỗi test gắn với một **test case** trong hệ thống quản lý test, qua tag `@case:<id>` và `@steps:<ids>`. Reporter tự viết xuất kết quả theo từng step, kèm phân loại lỗi (triage) |

Ba điều định hình toàn bộ framework:

1. **Grid vẽ trên `<canvas>`.** Hàng và ô là pixel, nên không locator nào đọc được giá trị trong grid.
2. **Dữ liệu đến chậm và bất đồng bộ.** Retry (`toPass`, `expect.poll`) là bắt buộc, không phải trang trí.
3. **Trạng thái UI được lưu phía server và dùng chung.** Bộ lọc và cột của widget mà test thay đổi sẽ ảnh hưởng tới mọi người, nên test phải trả lại như cũ trong `finally`.

---

## 2. Cấu trúc thư mục (dạng tổng quát)

```
<suite>/
├── package.json · playwright.config.ts · tsconfig.json (alias @fixtures, @utils/*, @env)
├── env.ts                 nguồn sự thật duy nhất: môi trường, URL, thông tin đăng nhập, viewport, patience()
├── preflight.ts           globalSetup: kiểm tra app và API có truy cập được không, trả lời trong vài giây
├── auth/login.setup.ts    project "setup": đăng nhập một lần, lưu storageState + sessionStorage
├── tests/
│   ├── fixtures.ts        test/expect dùng chung + fixture "problems" + các helper bằng chứng/cleanup
│   ├── <payload builders> tạo message dữ liệu test
│   └── <feature>/
│       ├── <feature>.ts   helper nghiệp vụ dùng chung cho các nhóm test
│       ├── smoke/  regression/  iteration/
├── utils/                 helper GENERIC: grid, dashboard, role, session, loading, seed…
├── reporters/             reporter xuất kết quả theo test case, triage lỗi, lịch sử chạy
└── scripts/               publish kết quả, chạy lại các lỗi do môi trường
```

Quy tắc đáng học:
- Nhóm của một spec được xác định bằng **thư mục** chứa nó, không bằng tag.
- **Helper trong `utils/` không chứa tên nghiệp vụ.** Viết `openRowAction(page, grid, {action, keyField})`, không viết `markOrderPrioritized`.
- Spec import qua **alias**, helper import nhau bằng đường dẫn tương đối.

---

## 3. Luồng chạy: từ `pnpm test` tới kết quả

```
pnpm test
  1. playwright.config.ts → env.ts: chọn môi trường, chặn nhầm sang production
  2. globalSetup (preflight): app + API có trả lời không?
  3. project "setup": dùng lại phiên còn hạn, hoặc đăng nhập (có thể chờ người làm MFA);
     chỉ coi là "đã đăng nhập" khi thấy một API call có bearer token trả 2xx
  4. project "chromium": từng spec, tuần tự
       beforeAll: tạo dữ liệu (bỏ qua nếu lần chạy này đã tạo)
       fixtures: storageState, khôi phục sessionStorage, "problems" (gom console error / HTTP lỗi)
       test: mở app → đổi role → test.step(...) → helper → expect
       finally: trả lại bộ lọc/cột/role đã đổi (lỗi cleanup chỉ cảnh báo, không che lỗi chính)
       cuối test: expect(significant(problems.*)).toEqual([])
  5. reporters: console · HTML · kết quả theo test case · triage · lịch sử
  6. (thủ công) publish kết quả từng step lên hệ thống quản lý test case
```

---

## 4. Canvas: framework thật làm gì (và không làm gì)

Framework **không** dùng screenshot so sánh, nhận dạng ảnh hay OCR. Nó kết hợp **5 kỹ thuật**:

| # | Kỹ thuật | API dùng | Bài luyện |
|---|---|---|---|
| 1 | **Click theo toạ độ**: lấy `boundingBox()` của canvas, mỗi hàng cao 25px (số đo được, không khai báo trong DOM), click tại `x + 120, y + 15 + row × 25`; cố định `deviceScaleFactor: 1` và viewport | `boundingBox`, `page.mouse.click/dblclick/move/wheel` | C2 |
| 2 | **Xác minh qua DOM**: sau cú click, chờ details panel gọi tên một hàng; retry cả khối vì canvas hiện ra trước khi vẽ xong | `toPass`, `expect.poll` | C2 |
| 3 | **Đọc giá trị ở details panel**, phần duy nhất của một hàng là HTML thật (bảng `th`/`td`), đọc một lượt bằng `evaluateAll` | `evaluateAll`, `getByRole('row')` | C3 |
| 4 | **Đọc dữ liệu đã vẽ grid** từ WebSocket feed (dashboard) hoặc HTTP response (bảng master data). Feed chỉ chứa các cột đang hiển thị, nên phải thêm cột trước | `page.on('websocket')`, `framereceived` | B8, C3 |
| 5 | **Đếm hàng bằng pixel**: `getImageData` trong trình duyệt, so mỗi dòng quét với pixel đầu dòng, gom theo 25px | `locator.evaluate` + Canvas 2D API | C3 |

Thứ tự ưu tiên mà framework khuyên: dữ liệu feed → đếm pixel → chữ trong dialog → hiệu ứng nhìn thấy được. Gọi thẳng REST API chỉ dành cho chuẩn bị dữ liệu, kiểm tra điều kiện và cleanup.

Ví dụ (code của `practice-kit/kit/utils/grid.ts`):

```ts
export async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    if (!(await waitForGridBody(scope, 10_000))) throw new Error('the grid is empty — no row to open');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('the grid canvas has no bounding box — the widget did not render');
    await page.mouse.dblclick(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT);
    await expect
      .poll(async () => ((await detailsPanelSubject(page).textContent()) ?? '').trim(), { timeout: 3_000 })
      .toMatch(/^(?!please select)./i);
  }).toPass({ timeout: 30_000 });
}
```

---

## 5. Ba nhóm kiến thức

| Nhóm | Gồm | Dùng nhiều nhất trong framework thật |
|---|---|---|
| **[A] TypeScript / JavaScript** | biến, hàm, object, mảng, vòng lặp, điều kiện, Promise, `async/await`, `try/catch/finally`, type, union, `Record`, `Partial`, `enum`, `as const`, module | `await` (hàng nghìn lần), arrow function, template literal, `?.` / `??`, `map/filter`, `try/finally` |
| **[B] Playwright chuẩn** | `test`, `expect`, `page`, locator, thao tác, assertion, fixture, hook, config, mạng | `test.step`, `locator` + `filter`, `toEqual/toBe`, `toBeVisible`, `toPass`, `getByRole`, `expect.soft`, `test.setTimeout` |
| **[C] Riêng của framework** | helper mở app đã đăng nhập, đổi role, mở dashboard grid, mở hàng canvas, đọc details panel, lọc / thêm cột rồi trả lại, row action, tạo dữ liệu, bằng chứng theo step, cleanup an toàn | mở app, đổi role, `significant(problems)`, khai báo môi trường, `attachStepShot`, tạo dữ liệu, `restoreQuietly`, mở grid, `openFirstRow`, đọc panel |

---

## 6. Nhiều cách làm cùng một việc: nên chọn cách nào

| Việc | Các cách | Nên dùng |
|---|---|---|
| Đọc giá trị của hàng | details panel · WebSocket feed · REST API | Panel trước; feed khi trường không có trên panel; API chỉ để chuẩn bị dữ liệu |
| Giá trị đang thay đổi | `expect.poll` · mở lại hàng mỗi vòng | Mở lại hàng, vì panel không tự cập nhật |
| Kiểm tra "không xảy ra" | `not.toBeVisible` · poll · **giữ trong một khoảng thời gian** | Giữ trong một khoảng (`holdsFor`), vì hai cách kia pass ngay lần đọc đầu |
| Lọc grid | thay bộ lọc · **thêm rule rồi gỡ đúng rule đó** | Thêm rồi gỡ, vì bộ lọc là của chung |
| Gõ chữ | `fill` · `pressSequentially` | `pressSequentially` cho ô có gợi ý (typeahead) |
| Chờ | web-first assertion · `toPass` · `expect.poll` · `waitForTimeout` | Ba cách đầu; `waitForTimeout` chỉ dùng có chủ đích và phải ghi chú |

---

## 7. Lỗ hổng kiến thức của người mới (theo thứ tự cản trở)

1. Lập trình bất đồng bộ (`async/await`, quên `await`).
2. Đọc TypeScript strict (chữ ký hàm, union, `Record`, `Partial`, generic).
3. Hàm là giá trị (callback, closure, predicate).
4. Module và alias; biết đặt helper ở đâu.
5. Mô hình Playwright (browser → context → page, locator lazy và strict, auto-wait).
6. Locator khi không có test id.
7. Chờ và retry đúng cách.
8. Mô hình canvas.
9. Hai môi trường chạy (Node và trình duyệt) trong `evaluate`.
10. Mạng cơ bản (HTTP, JSON, bearer token, WebSocket).
11. Quy ước của bộ test (cleanup, thông điệp lỗi, khai báo môi trường, header spec).
12. Nghiệp vụ và dữ liệu (đơn hàng, dashboard, role, cảnh báo, tạo dữ liệu theo lần chạy).
13. Gắn test với test case, bằng chứng, triage.
14. Công cụ (pnpm, `.env`, chế độ headed / UI, trace viewer, codegen).

Thứ tự học đề xuất được triển khai thành 21 module trong [02-Automation-learning-roadmap.md](02-Automation-learning-roadmap.md).
