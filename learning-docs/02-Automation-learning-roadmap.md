# 02 — Lộ trình học Automation (Learning Roadmap)

> **Phase 2.** Đã được duyệt ở Checkpoint 2. Dựa trên `01-Reference-framework-analysis.md`. Bản public: không chứa tên hệ thống, mã nội bộ hay code của bộ test tham chiếu.
> **Quy ước ngôn ngữ:**
> - phần giải thích và giao diện hiển thị cho người học viết bằng **tiếng Việt**;
> - mọi thứ liên quan đến code viết bằng **tiếng Anh**: tên lệnh, API, biến, comment trong code, error/log gốc.
>
> Thuật ngữ kỹ thuật giữ nguyên tiếng Anh (locator, fixture, assertion…), lần đầu xuất hiện có giải thích tiếng Việt.

---

## Mục lục

1. [Mục tiêu cuối cùng](#1-mục-tiêu-cuối-cùng)
2. [Nguyên tắc thiết kế lộ trình](#2-nguyên-tắc-thiết-kế-lộ-trình)
3. [Cách nền tảng học vận hành](#3-cách-nền-tảng-học-vận-hành)
4. [Bản đồ lộ trình](#4-bản-đồ-lộ-trình)
5. [Chi tiết từng module](#5-chi-tiết-từng-module)
6. [Ma trận lệnh: lệnh nào được giới thiệu ở đâu](#6-ma-trận-lệnh-lệnh-nào-được-giới-thiệu-ở-đâu)
7. [Tiêu chí hoàn thành module (mastery gate)](#7-tiêu-chí-hoàn-thành-module-mastery-gate)
8. [Ước lượng thời gian](#8-ước-lượng-thời-gian)
9. [Những gì cố ý KHÔNG dạy](#9-những-gì-cố-ý-không-dạy)

---

## 1. Mục tiêu cuối cùng

Học xong lộ trình, người học có thể:

1. **Đọc hiểu** một spec thật của framework tham chiếu, ví dụ một spec thật về cảnh báo đơn hàng, và giải
   thích từng dòng làm gì, cho tới tận lệnh `page.mouse.dblclick` nằm sâu trong helper.
2. **Phân biệt** một lệnh thuộc nhóm nào: **[A]** ngôn ngữ TypeScript/JavaScript, **[B]** API chuẩn
   của Playwright, hay **[C]** hàm do framework tham chiếu tự viết.
3. **Viết mới** một spec theo đúng convention của repo: có `automatedOn`, tag `@case`/`@steps`,
   `test.step`, `attachStepShot`, cleanup trong `finally`, kiểm tra `significant(problems)`, và thông
   điệp lỗi nêu được nguyên nhân.
4. **Tương tác với Canvas grid** đúng cách framework thật làm: click theo toạ độ, xác minh kết quả qua DOM, đọc
   dữ liệu từ details panel hoặc WebSocket feed, đếm hàng bằng pixel.
5. **Đọc log khi test fail** và biết fail ở bước nào, vì sao, nên sửa gì. Cách phân loại lỗi mô
   phỏng cách bộ test thật phân loại lỗi (failure triage).

---

## 2. Nguyên tắc thiết kế lộ trình

| # | Nguyên tắc | Lý do (từ phân tích repo) |
|---|---|---|
| 1 | **Ưu tiên theo tần suất thật trong framework thật.** Lệnh dùng nhiều được học sớm và luyện nhiều. | `openAuthenticatedApp` có ở 176 spec, `test.step` được gọi 1.051 lần, còn `getByLabel` chỉ có 3 lần (tài liệu 01). |
| 2 | **Mỗi lệnh mới được luyện riêng trước, rồi mới kết hợp** với lệnh đã học. | Theo yêu cầu gốc. Mỗi module có bài "isolated" rồi đến bài "combined". |
| 3 | **Học cơ chế thô trước, helper của framework thật sau.** Ví dụ: tự click canvas bằng `page.mouse` (B), sau đó mới dùng `openFirstRow` (C) và hiểu nó bọc những gì. | Người học cần biết helper che giấu điều gì để debug được khi nó fail. |
| 4 | **Ba nhóm kiến thức A / B / C luôn được gắn nhãn**, kể cả trong bài tập và log. | Yêu cầu gốc. |
| 5 | **Mock-up mô phỏng đúng các "bẫy" thật của framework thật**: canvas, typeahead bỏ qua `fill()`, nút Submit hiện trước khi form sẵn sàng, toast cũ còn sót, dữ liệu đến chậm. | Các bẫy này là lý do `toPass`, `expect.poll`, `pressSequentially`, `waitForDialogForm`… tồn tại. Không có bẫy thì học thuộc lòng mà không hiểu. |
| 6 | **Không có `data-testid` ở các module B2 trở đi.** | App thật không có test id . |
| 7 | **Bài tập chạy như một dự án thật**: viết code → nhấn Chạy → Playwright chạy thật trên mock-up → báo pass/fail theo từng step kèm log, screenshot, vị trí dòng lỗi. | Theo phản hồi Checkpoint 1, câu 3. |
| 8 | **Project luyện tập cấu hình giống framework thật**: pnpm, `@fixtures` / `@utils/*` / `@env`, custom fixture, `workers: 1`, reporter tự viết. | Kỹ năng học được dùng thẳng vào repo thật. |

---

## 3. Cách nền tảng học vận hành

Phần này chỉ mô tả ở mức yêu cầu. Thiết kế kỹ thuật để đến Phase 4.

### 3.1 Đăng nhập và chọn điểm xuất phát

- Mỗi người học có **tài khoản riêng** (tên đăng nhập + mật khẩu, lưu cục bộ). Tiến độ lưu theo từng
  người.
- **Lần đăng nhập đầu tiên**, người học chọn nơi bắt đầu:

| Lựa chọn trên giao diện | Bắt đầu ở | Dành cho |
|---|---|---|
| "Tôi chưa biết lập trình" | **A1** | Người mới hoàn toàn |
| "Tôi biết JavaScript cơ bản" | **A3** | Đã biết biến, hàm, mảng, vòng lặp |
| "Tôi biết JavaScript, chưa biết TypeScript" | **A5** | Đã quen async/await |
| "Tôi biết TypeScript, chưa biết Playwright" | **B1** | |
| "Tôi biết Playwright, muốn học riêng phần framework thật" | **C1** | |

- Có thêm **bài kiểm tra nhanh tuỳ chọn** (5–8 câu cho mỗi mốc). Nếu làm sai nhiều, hệ thống *gợi ý*
  lùi một mốc, nhưng **người học vẫn là người quyết định**.
- Các module đứng trước điểm xuất phát được đánh dấu "Bỏ qua". Chúng vẫn mở để xem lại và có thể làm
  bất cứ lúc nào.
- Điểm xuất phát đổi được bất cứ lúc nào trong trang cá nhân.

### 3.2 Một bài học gồm những gì

```
Module (ví dụ C2 – Tương tác Canvas)
└── Bài học (lesson)
    ├── 1. Giải thích (tiếng Việt) + sơ đồ
    ├── 2. Code mẫu (tiếng Anh) lấy từ framework tham chiếu thật, ghi nguồn file:line, gắn nhãn [A]/[B]/[C]
    ├── 3. Mock-up: màn hình nhỏ dựng riêng cho bài, mở xem và thao tác tay được
    └── 4. Bài tập
          ├── đề bài (tiếng Việt) + file spec khởi đầu (tiếng Anh, có chỗ TODO)
          ├── nút ▶ Chạy
          └── bảng kết quả (xem 3.3)
```

### 3.3 Nhấn "Chạy" thì chuyện gì xảy ra

Bài tập không được chấm bằng cách so sánh chuỗi. Code của người học được **chạy thật bằng
`@playwright/test`** trên mock-up của bài, giống hệt cách chạy dự án thật:

```
Người học nhấn ▶ Chạy
   │
   ├─1. Kiểm tra tĩnh: TypeScript type-check (tsc --noEmit) + luật riêng của bài
   │      (ví dụ "bài này phải dùng pressSequentially", "không được dùng waitForTimeout")
   ├─2. Playwright chạy spec của người học trên mock-up của bài
   │      (có thể bật chế độ "xem trình duyệt chạy", tức headed / slowMo)
   ├─3. Chạy thêm "kiểm tra ẩn" (hidden checks) để xác nhận kết quả cuối thật sự đúng,
   │      không chỉ "không có lỗi"
   └─4. Trả về bảng kết quả:
          ✔ / ✘ từng test.step
          dòng code bị lỗi (file:line) + error gốc tiếng Anh của Playwright
          GIẢI THÍCH tiếng Việt + phân loại lỗi + gợi ý sửa
          screenshot lúc fail, log console của trang, (tuỳ chọn) trace / video
          lịch sử các lần chạy của bài này
```

**Phân loại lỗi** (phỏng theo cách phân loại lỗi của bộ test thật, ở mức người mới):

| Nhóm lỗi (hiển thị) | Nhận biết từ | Ví dụ giải thích |
|---|---|---|
| Lỗi cú pháp / kiểu (TypeScript) | output của `tsc` | "Dòng 12: thiếu dấu `)`." / "`rows` có kiểu `string[]`, không gọi `.click()` được." |
| Quên `await` | lint rule + triệu chứng lúc chạy | "Dòng 8 gọi `click()` nhưng không `await`, nên test chạy tiếp trước khi click xong." |
| Không tìm thấy phần tử | `waiting for locator(...)` + timeout | "Locator `.btn-save` không khớp phần tử nào. Trên mock-up nút này có class `btn-submit`." |
| Strict mode violation | `strict mode violation: … resolved to 3 elements` | "Locator khớp 3 phần tử. Hãy thu hẹp bằng `.filter()` hoặc scope vào widget." |
| Hết thời gian chờ | `Timeout … exceeded` | "Dữ liệu đến sau 8 giây mà assertion chỉ chờ 5 giây. Xem lại `expect.poll` / `toPass`." |
| Assertion sai | `Expected: … Received: …` | "Mong đợi `Pending Confirmation`, thực tế là `Order Confirmed`. Có thể bạn đọc nhầm hàng." |
| Kết quả cuối sai (hidden check) | test của người học pass nhưng kiểm tra ẩn fail | "Test của bạn pass, nhưng hàng được mở là SO-002 chứ không phải SO-001." |
| Cleanup bị thiếu | hidden check trạng thái mock sau khi chạy | "Bộ lọc của widget vẫn còn rule bạn thêm. Hãy khôi phục trong `finally`." |

### 3.4 Mock-up mô phỏng framework thật

Mỗi mock-up là **một màn hình nhỏ đúng một khái niệm** (một trang login, một grid canvas, một dialog
action…), không phải cả ứng dụng. Các bài tổng hợp (cuối module C và Capstone) dùng một **"Mini Ops"**
ghép từ các mock-up đó, có login, settings panel, dashboard, canvas grid, details panel, actions và
toast.

> Chi tiết danh sách mock-up và bài tập để Phase 3 (`03-Exercise-catalog.md`). Kỹ thuật dựng để
> Phase 4.

---

## 4. Bản đồ lộ trình

```
        ┌──────────────────────── Category A: TypeScript / JavaScript ────────────────────────┐
 Start→ │ A1 Giá trị & điều kiện → A2 Hàm, object, mảng, vòng lặp → A3 Hàm nâng cao & dữ liệu │
        │                 → A4 Bất đồng bộ (async/await) → A5 TypeScript cho người đọc code    │
        └───────────────────────────────────────────┬──────────────────────────────────────────┘
                                                     ▼
        ┌──────────────────────────── Category B: Playwright chuẩn ────────────────────────────┐
        │ B1 Project & test đầu tiên → B2 Locator → B3 Thao tác → B4 Assertion                  │
        │   → B5 Chờ & retry → B6 Tổ chức test & fixture → B7 Đăng nhập & session               │
        │   → B8 Trình duyệt & mạng (evaluate, page.on, websocket)                               │
        └───────────────────────────────────────────┬──────────────────────────────────────────┘
                                                     ▼
        ┌─────────────────────────── Category C: Framework & Canvas ──────────────────────────────────┐
        │ C1 Nền móng framework thật (fixtures, openAuthenticatedApp, switchRole, automatedOn …)          │
        │   → C2 Tương tác Canvas → C3 Đọc dữ liệu Canvas → C4 Dashboard, bộ lọc & cột          │
        │   → C5 Row action & dialog → C6 Dữ liệu test & backend bất đồng bộ                    │
        │   → C7 Báo cáo, hệ thống quản lý test case & convention → C8 Capstone: viết spec hoàn chỉnh                  │
        └───────────────────────────────────────────────────────────────────────────────────────┘
```

**Điều kiện tiên quyết** (→ nghĩa là "phải xong trước"):

- A1 → A2 → A3 → A4 → A5 → B1. Riêng A5 có thể học song song với B1–B2.
- B1 → B2 → B3 → B4 → B5. B6 cần B4. B7 cần B6. B8 cần A3 + B4.
- C1 cần B6 + B7. C2 cần B3 + B5. C3 cần C2 + B8. C4 cần C1 + C3.
- C5 cần C4. C6 cần C4 + A4. C7 cần C1 + B6. C8 cần tất cả.

---

## 5. Chi tiết từng module

Cách đọc mỗi bảng:
- **Lệnh mới** là những lệnh module giới thiệu lần đầu. Mỗi lệnh có ít nhất một bài luyện riêng.
- **Ôn lại** là những lệnh đã học, được kết hợp vào bài tổng hợp.
- Trên máy có tài liệu nội bộ, nền tảng còn hiện thêm tab "Trong repo thật" (không publish).

### Category A — TypeScript / JavaScript

Các bài nhóm A không cần trình duyệt. Bài tập vẫn chạy bằng **Playwright Test runner** (`test` +
`expect` chạy được cả code thuần), nên người học quen ngay với cách chạy và đọc kết quả của dự án thật.

#### A1 — Giá trị, biến và điều kiện

| | |
|---|---|
| Mục tiêu | Khai báo và dùng biến; hiểu các kiểu cơ bản; ghép chuỗi; rẽ nhánh. |
| Lệnh mới [A] | `const`, `let`, `string`/`number`/`boolean`/`null`/`undefined`, toán tử `=== !== && \|\| !`, template literal `` `${}` ``, `if / else`, toán tử ba ngôi, `console.log` |
| Bài tổng hợp | Tạo mã đơn hàng theo pattern framework thật `${RUN}<index><SO\|PO\|PR>TST` từ các tham số cho trước. |

#### A2 — Hàm, object, mảng và vòng lặp

| | |
|---|---|
| Mục tiêu | Viết và gọi hàm; tham số mặc định; làm việc với object và mảng; lặp. |
| Lệnh mới [A] | `function`, arrow function `=>`, `return`, tham số mặc định, object literal, truy cập `.` / `[]`, mảng, `.length`, `for…of`, `for` có chỉ số (cả chạy ngược), `break/continue` |
| Ôn lại | A1 |
| Bài tổng hợp | Từ một mảng các "rule" bộ lọc, viết `describeFilterRule(rule)` cho ra `Material Number Contains 1020`. Đây là phiên bản rút gọn của hàm thật helper tương ứng. |

#### A3 — Hàm nâng cao và xử lý dữ liệu

| | |
|---|---|
| Mục tiêu | Biến đổi dữ liệu đọc được từ UI theo cách code framework thật làm. |
| Lệnh mới [A] | `map / filter / find / some / every / includes`, destructuring (cả trong tham số), spread `...`, rest parameter, `?.`, `??`, `Object.entries / fromEntries`, `Map`, `Set`, regex cơ bản (`test`, `exec`, `^ $ \s* \d+`), closure, hàm trả về hàm |
| Ôn lại | A1–A2 |
| Bài tổng hợp | Cho danh sách cặp `[label, value]` "đọc từ details panel" và danh sách alert. Viết `toRecord`, `has('PEND-CONF','PEND-OVERDUE')` và `describeAlerts`, rồi kiểm tra bằng `expect`. |

#### A4 — Bất đồng bộ: Promise, async/await, lỗi

| | |
|---|---|
| Mục tiêu | Hiểu vì sao *mọi* lệnh Playwright đều phải `await`; xử lý lỗi và cleanup. |
| Lệnh mới [A] | Promise, `async function`, `await`, `Promise<T>`, `try / catch / finally`, `throw new Error(...)`, `Promise.all`, `Promise.race`, `setTimeout` (để hiểu thời gian), lỗi quên `await` |
| Ôn lại | A1–A3 |
| Bài tổng hợp | Một "API giả" trả dữ liệu sau một khoảng ngẫu nhiên và đôi khi lỗi. Viết `retryUntil(fn, timeout)`, một phiên bản tự chế của `toPass`, có cleanup đảm bảo chạy kể cả khi lỗi. |

#### A5 — TypeScript cho người đọc code framework thật

| | |
|---|---|
| Mục tiêu | Đọc được chữ ký hàm của framework thật; viết type cho dữ liệu của mình; tổ chức module. |
| Lệnh mới [A] | type annotation, `type` / `interface`, thuộc tính optional `?`, union và literal type (`'keep' \| FilterRule[]`), `Record<K,V>`, `Partial<T>`, `Promise<T>`, `enum`, `as const`, `keyof typeof`, type guard `x is T`, generic khi đọc (`base.extend<…>`), `import / export / import type`, path alias trong `tsconfig.json` |
| Ôn lại | A1–A4 |
| Bài tổng hợp | Viết module `alerts.ts` mini: catalogue `ALERT` `as const`, type `AlertCode`, hàm `expectAlert(alerts, code)` có type đầy đủ, import qua alias `@lib/alerts`. `tsc` phải sạch lỗi. |

### Category B — Playwright chuẩn

Từ đây mỗi bài có **mock-up** riêng. Các module B dạy API chuẩn trên mock-up có giao diện giống framework thật,
nhưng **chưa dùng helper framework thật**.

#### B1 — Project Playwright và test đầu tiên

| | |
|---|---|
| Mục tiêu | Hiểu cấu trúc một project như framework thật, chạy test và đọc báo cáo. |
| Lệnh mới [B] | `pnpm` scripts, `playwright.config.ts` (`testDir`, `use.baseURL`, `timeout`, `expect.timeout`, `reporter`, `screenshot`, `trace`), `test(title, async ({ page }) => …)`, `page.goto('/')`, `expect(page).toHaveTitle / toHaveURL`, chạy từ CLI (`--headed`, `--ui`, `--grep`), HTML report, trace viewer |
| Ôn lại | A4, A5 |
| Mock-up | Trang "Welcome" của Mini Ops |

#### B2 — Locator: tìm phần tử khi không có test id

| | |
|---|---|
| Mục tiêu | Viết locator bền vững theo cách framework thật làm. |
| Lệnh mới [B] | `page.locator(css)` (tag, class, attribute `[id^=…]`, `:has()`, `:visible`), `getByRole(role, { name, exact })`, `getByText`, `getByPlaceholder`, `.filter({ hasText, has })`, regex có neo `^\s*…\s*$`, `.first() / .last() / .nth()`, locator lồng (scope), `locator.or()`, strict mode, `count()` |
| Ôn lại | B1, A3 (regex) |
| Mock-up | Dashboard có 3 widget trùng nhiều chữ ("Sales Orders", "Sales Orders Archive"…), không có test id |

#### B3 — Thao tác người dùng

| | |
|---|---|
| Mục tiêu | Click, nhập liệu, chọn, phím tắt. Biết khi nào `fill()` không đủ. |
| Lệnh mới [B] | `click()`, `dblclick()`, `click({ button: 'right' })`, `fill()`, **`pressSequentially(text, { delay })`**, `check()`, `selectOption()`, `hover()`, `keyboard.press('Escape')`, `isVisible()`, `isEditable()` |
| Ôn lại | B2 |
| Mock-up | Form login hai bước + modal Advanced Filter với **typeahead chỉ phản ứng với key event** |

#### B4 — Assertion

| | |
|---|---|
| Mục tiêu | Phân biệt web-first assertion và value assertion; viết thông điệp lỗi có ích. |
| Lệnh mới [B] | `expect(locator).toBeVisible / toHaveCount / toHaveText / toContainText / toHaveValue / toBeEnabled / toBeChecked / toHaveClass / toBeAttached`, `.not`, `expect(value).toBe / toEqual / toContain / toMatch / toBeDefined / toBeGreaterThan`, tham số message `expect(x, 'why')`, `expect.soft`, đọc giá trị `innerText / textContent / allInnerTexts / inputValue` |
| Ôn lại | B2, B3, A3 |
| Mock-up | Details panel tĩnh (bảng th/td, tab, alert card) |

#### B5 — Chờ và retry

| | |
|---|---|
| Mục tiêu | Viết test ổn định trên UI có dữ liệu đến chậm và re-render. |
| Lệnh mới [B] | auto-waiting, các loại timeout (action / expect / test / navigation), `locator.waitFor({ state })`, **`expect(async () => {...}).toPass({ timeout, intervals })`**, **`expect.poll(fn, { message, timeout }).toBe(...)`**, `page.waitForURL`, vì sao `waitForTimeout` là phương án cuối, khái niệm "kiểm tra phủ định cần giữ trong một khoảng thời gian" |
| Ôn lại | B3, B4, A4 |
| Mock-up | Nút điều hướng "nuốt" click đầu tiên; giá trị cập nhật sau 3–10 giây; skeleton loading |

#### B6 — Tổ chức test và fixture

| | |
|---|---|
| Mục tiêu | Cấu trúc spec giống framework thật; viết custom fixture. |
| Lệnh mới [B] | `test.describe(title, { tag }, fn)`, tag (`@smoke`, `@case:123`, `@steps:2,3`), **`test.step` (có trả về giá trị)**, `test.beforeAll / beforeEach / afterEach`, `test.use({...})`, `test.setTimeout`, `test.skip`, `test.info()` (`outputPath`, `attach`, `annotations`), **`base.extend<…>({ fixture: async ({ page }, use) => … })`**, override fixture có sẵn, `page.screenshot`, project và `dependencies` |
| Ôn lại | B1–B5, A5 (generic) |
| Mock-up | Mini Ops có cố ý sinh console error và HTTP 500 để fixture `problems` bắt được |

#### B7 — Đăng nhập và lưu session

| | |
|---|---|
| Mục tiêu | Đăng nhập một lần cho cả bộ test, như project `setup` của framework thật. |
| Lệnh mới [B] | project `setup` + `dependencies`, `context.storageState({ path })`, `use: { storageState }`, `browser.newContext()`, sessionStorage không nằm trong storageState, `context.addInitScript`, `page.waitForFunction` |
| Ôn lại | B6 |
| Mock-up | Login hai bước, token lưu trong **sessionStorage**, session hết hạn sau N phút |

#### B8 — Trình duyệt và mạng

| | |
|---|---|
| Mục tiêu | Chạy code trong trình duyệt; nghe sự kiện trang; đọc dữ liệu mạng. |
| Lệnh mới [B] | `page.evaluate` / `locator.evaluate` / `evaluateAll` (hai runtime, tham số phải serialize được), `page.on('console' \| 'pageerror' \| 'response')`, **`page.on('websocket')` + `socket.on('framereceived' \| 'framesent')`**, `page.request.get/post` kèm header Authorization, `getComputedStyle` |
| Ôn lại | A3, A4, B4 |
| Mock-up | Trang nhận dữ liệu qua WebSocket (frame SignalR-like, ngăn cách bằng `0x1e`) + REST API mock |

### Category C — Framework & Canvas

Project luyện tập có sẵn thư viện **`practice-kit/kit/utils/`** với **tên hàm và chữ ký giống hệt framework thật**
(`openAuthenticatedApp`, `switchRole`, `openDashboardGrid`, `openFirstRow`, `rowDetailValue`…), viết lại
cho Mini Ops. Trong mỗi module C, người học **tự cài phiên bản đơn giản trước**, sau đó dùng phiên bản
đầy đủ có sẵn và so sánh với code thật trong repo.

#### C1 — Nền móng framework thật

| | |
|---|---|
| Mục tiêu | Viết được "khung" mà mọi spec framework thật đều có. |
| Lệnh mới [C] | `test` / `expect` từ `@fixtures`, fixture `problems` + `significant(...)`, `automatedOn(...)`, `openAuthenticatedApp(page)`, `switchRole(page, Role.X)` + `enum Role`, `patience(ms)`, `attachStepShot(page, step, name)`, `restoreQuietly(fn, what)`, alias `@fixtures` / `@utils/*` / `@env` |
| Ôn lại | B6, B7, A4 |
| Mock-up | Mini Ops: settings panel đổi role làm **app reload và cấp token mới**, có độ trễ |
| Bài tổng hợp | Spec khung: env guard → mở app → đổi role → 2 `test.step` → screenshot bằng chứng → kiểm tra `problems`. |

#### C2 — Tương tác Canvas

| | |
|---|---|
| Mục tiêu | Click đúng hàng trên canvas và xác minh đã click đúng. |
| Lệnh mới (B áp dụng trong ngữ cảnh framework thật) | `locator('canvas').boundingBox()`, `page.mouse.click / dblclick / move / wheel / down / up`, công thức toạ độ `box.x + 120, box.y + 15 + row * 25`, `CANVAS_ROW_HEIGHT`, `deviceScaleFactor: 1` + viewport cố định, xác minh qua DOM (header details panel), retry vì canvas hiện ra trước khi vẽ xong, `parkPointer` |
| Lệnh mới [C] | `openGridRow`, `openFirstRow`, `openRowContextActions`, `waitForGridBody`, `waitForNoSkeleton` |
| Ôn lại | B3, B5 |
| Mock-up | Canvas grid 25px/hàng, header DOM phía trên, skeleton → vẽ trễ, double-click mở details panel, chuột phải mở context menu "Show Actions" |
| Bài tổng hợp | Tự viết `openGridRow` → so với bản `practice-utils` → mở hàng thứ 3 và xác minh panel hiện đúng mã đơn. |

#### C3 — Đọc dữ liệu Canvas

| | |
|---|---|
| Mục tiêu | Lấy được giá trị mà canvas không cho đọc. |
| Lệnh mới [C] | `rowDetailValue`, `rowDetailValues`, `expandRowDetailSections`, `openDetailsTab`, `readRowAlerts`, `panelWhen`, `captureFeedRows` (+ `reset`), `captureApiPayloads`, `canvasRowCount` (`getImageData`), `totalRowCount`, "payload bị giới hạn theo cột đang hiển thị" |
| Ôn lại | C2, B8, A3 |
| Mock-up | Canvas grid + details panel (có section thu gọn `display:none`) + WebSocket feed chỉ đẩy các cột đang hiển thị + bảng canvas nhỏ không có phân trang |
| Bài tổng hợp | Đọc cùng một giá trị bằng 3 cách (panel, feed, pixel count), giải thích khác biệt và chọn cách framework thật khuyên dùng. |

#### C4 — Dashboard, bộ lọc và cột

| | |
|---|---|
| Mục tiêu | Vào đúng dashboard, lọc tới đúng đơn hàng, và **trả lại trạng thái chia sẻ**. |
| Lệnh mới [C] | `widget`, `soleGridWidget`, `selectDashboard` (vì sao phải xác minh bằng API), `openDashboardGrid(page, rules \| 'keep')`, `FilterRule`, `openAdvancedFilter`, `addFilterRule`, `saveAdvancedFilter`, `readFilterRules`, `setGridFilter` (thay thế) so với `addGridFilterRules` / `narrowToRow` (thêm + `restore`), `addGridColumn` / `removeGridColumn` / `withColumns`, `dismissOpenDialogs` |
| Ôn lại | C1–C3, B5 |
| Mock-up | Mini Ops có **bộ lọc và cột lưu phía server, dùng chung** (bài chạy xong sẽ kiểm tra đã khôi phục chưa), dashboard picker có độ trễ "đổi rồi bị đổi ngược" |
| Bài tổng hợp | Tìm đơn `SO-…TST` bằng `narrowToRow`, đọc 2 trường, khôi phục bộ lọc trong `finally`. Kiểm tra ẩn sẽ xác nhận bộ lọc đã trở về như cũ. |

#### C5 — Row action và dialog

| | |
|---|---|
| Mục tiêu | Thực hiện một nghiệp vụ trên hàng và chứng minh nó thật sự đã chạy. |
| Lệnh mới [C] | `openRowActionViaContextMenu`, `openRowAction`, `actionDialog`, `waitForDialogForm` (Submit hiện trước khi form sẵn sàng), `actionFormLabels`, `fillActionFormField`, `chooseActionFormValue`, `fillActionFormDate`, `confirmActionSubmit`, `submitRowAction(page, /toast/)` + `settleToasts`, `submitActionTryingEachReason`, `rowActionIds` / `blockedRowActionLabels` (phân quyền theo role) |
| Ôn lại | C2–C4, C1 (`switchRole`) |
| Mock-up | Action menu (có mục bị khoá theo role), dialog có spinner, toast tự tắt sau vài giây, một số "reason" bị từ chối |
| Bài tổng hợp | Viết lại kịch bản "đánh dấu ưu tiên một đơn" trên Mini Ops: Mark as prioritized → xác minh `Is Prioritized = Yes` → khôi phục. |

#### C6 — Dữ liệu test và backend bất đồng bộ

| | |
|---|---|
| Mục tiêu | Tạo dữ liệu riêng cho mỗi lần chạy và chờ backend xử lý xong. |
| Lệnh mới [C] | Khái niệm seeding qua message queue (trên Mini Ops: một endpoint "publish" giả lập độ trễ của enrichment), `publishTomessage queue` (bản mô phỏng), `runStamp`, `seededAlready` / `markSeeded`, `E2E_REUSE_RUN`, payload builder kiểu `s4-payloads` (`alertSalesOrder(order, spec)`, `Partial<>`), `findSeededOrder`, `stateWhen` / `openOrderWhen`, `holdsFor` cho kiểm tra "không đổi" |
| Ôn lại | C4, C3, A4, A5 |
| Mock-up | Mini Ops: đơn mới hiện sau 10–40 giây, alert được tính lại mỗi "pass" |
| Bài tổng hợp | Viết lại kịch bản "đơn chờ xác nhận sinh cảnh báo": seed trong `beforeAll` → chờ alert hai cảnh báo PEND-CONF + PEND-OVERDUE → `expectAlert` → khôi phục. |

#### C7 — Báo cáo, hệ thống quản lý test case và convention

| | |
|---|---|
| Mục tiêu | Viết spec "được merge". Đọc báo cáo và phân loại lỗi như framework thật. |
| Lệnh mới [B/C] | Reporter API (`onBegin`, `onTestEnd`, `onEnd`; `test.tags`, `results[].attachments`), cách reporter gom kết quả theo case (worst-wins), step id hệ thống quản lý test case ≠ số thứ tự, các bucket của triage (`infra-unreachable`, `session-lost`, `seeding`, `app-stall`, `timeout-budget`, `assertion`, `unknown`), quy ước header spec (case id, rule, *Out of scope*), "helper dùng chung không chứa tên nghiệp vụ", thông điệp lỗi nêu nguyên nhân, `setTimeout` phải lớn hơn tổng ngân sách chờ bên trong |
| Ôn lại | C1, B6 |
| Mock-up | Không cần mock mới. Dùng kết quả chạy của các bài trước. |
| Bài tổng hợp | Viết một reporter mini xuất `results.json` theo `@case`; sửa một spec "vi phạm convention" cho tới khi checklist kiểu spec-linter pass. |

#### C8 — Capstone: viết spec hoàn chỉnh

| | |
|---|---|
| Mục tiêu | Từ một "hệ thống quản lý test case test case" (đề bài nhiều step bằng tiếng Việt), tự viết spec hoàn chỉnh trên Mini Ops. |
| Yêu cầu | Đúng convention C7; dùng tối thiểu: seeding (C6), canvas (C2–C3), bộ lọc + khôi phục (C4), một action (C5), bằng chứng từng step (C1); chạy pass 3 lần liên tiếp (không flaky). |
| Đánh giá | Kiểm tra ẩn + checklist convention + phần review của tôi ở Phase 5. |
| Tuỳ chọn | Đọc và giải thích một spec thật mới trong repo (ví dụ một spec `transport-details`) mà không cần chạy. |

---

## 6. Ma trận lệnh: lệnh nào được giới thiệu ở đâu

Xếp theo bảng §13 của tài liệu 01. ● = giới thiệu và luyện riêng, ○ = dùng lại trong bài tổng hợp.

| Lệnh / method | Nhóm | Hạng framework thật | Giới thiệu | Dùng lại ở |
|---|---|---|---|---|
| `async` / `await` | A | 1 | A4 ● | mọi module sau ○ |
| `test` / `describe` / `step` + tag | B | 2 | B1 / B6 ● | B7–C8 ○ |
| `expect` (web-first + value + message) | B | 3 | B4 ● | B5–C8 ○ |
| `openAuthenticatedApp` | C | 4 | C1 ● | C2–C8 ○ |
| `switchRole` | C | 5 | C1 ● | C5, C8 ○ |
| `locator` / `filter` / `getByRole` | B | 6 | B2 ● | B3–C8 ○ |
| `toPass` / `expect.poll` | B | 7 | B5 ● | C1–C8 ○ |
| `significant(problems)` | C | 8 | C1 ● (fixture ở B6) | C2–C8 ○ |
| `automatedOn` | C | 9 | C1 ● | C2–C8 ○ |
| `try/finally` + `restoreQuietly` | A + C | 10 | A4 ● / C1 ● | C4–C8 ○ |
| `attachStepShot` | C | 11 | C1 ● (`attach` ở B6) | C2–C8 ○ |
| `publishTomessage queue` + `runStamp` + `seededAlready` | C | 12 | C6 ● | C8 ○ |
| `openDashboardGrid` / `widget` / `soleGridWidget` | C | 13 | C4 ● (`widget` dạng thô ở B2) | C5–C8 ○ |
| `test.setTimeout` / `beforeAll` / `test.use` | B | 14 | B6 ● | C6, C8 ○ |
| `openFirstRow` | C | 15 | C2 ● | C3–C8 ○ |
| `rowDetailValue(s)` / `panelWhen` | C | 16 | C3 ● | C4–C8 ○ |
| `patience` | C | 17 | C1 ● | C6, C8 ○ |
| `captureFeedRows` + cột / `withColumns` | C | 18 | C3 ● / C4 ● (thô ở B8) | C8 ○ |
| `narrowToRow` / `findSeededOrder` / `readFilterRules` | C | 19 | C4 ● / C6 ● | C8 ○ |
| `openRowActionViaContextMenu` + `actionForm*` + `submitRowAction` | C | 20 | C5 ● | C8 ○ |
| `click` / `fill` / `pressSequentially` / `check` / `keyboard.press` | B | 21 | B3 ● | B4–C8 ○ |
| `canvasRowCount` | C | 22 | C3 ● | C8 ○ |
| `expect.soft` | B | 23 | B4 ● | C3, C8 ○ |
| `page.mouse.*` + `boundingBox` | B | 24 | C2 ● (click chuột phải ở B3) | C3, C5 ○ |
| `evaluate` / `evaluateAll` | B | 25 | B8 ● | C3 ○ |
| `holdsFor` | C | 26 | C6 ● (khái niệm ở B5) | C8 ○ |

---

## 7. Tiêu chí hoàn thành module (mastery gate)

Module chỉ được đánh dấu **"Hoàn thành"** khi đạt đủ:

1. **Tất cả bài tập pass**, gồm cả kiểm tra ẩn. Riêng bài tổng hợp phải **pass 2 lần liên tiếp**, để
   loại trường hợp pass may mắn với code flaky.
2. **Câu hỏi hiểu bài** (3–5 câu, tiếng Việt): giải thích *vì sao* dùng lệnh này. Ví dụ: "Vì sao
   `openGridRow` không dùng `locator.dblclick()`?"
3. **Phân loại A/B/C**: gắn đúng nhãn cho 5 lệnh lấy từ code thật.
4. Từ module **C1** trở đi, ở Phase 5 tôi review code của bạn trước khi mở module tiếp theo (theo yêu
   cầu gốc: *không chuyển module khi chưa đủ hiểu*).

Nền tảng lưu lại số lần chạy, các lỗi hay gặp và thời gian làm của từng bài, để Phase 5 tập trung vào
đúng chỗ yếu.

---

## 8. Ước lượng thời gian

Thời gian dưới đây là cho người học trung bình, tính cả bài tập.

| Nhóm | Module | Thời gian ước tính |
|---|---|---|
| A | A1–A5 | 18–25 giờ (bỏ qua được nếu đã biết) |
| B | B1–B8 | 25–35 giờ |
| C | C1–C8 | 30–45 giờ |
| | **Tổng (từ A1)** | **~75–105 giờ** |
| | Bắt đầu từ B1 | ~55–80 giờ |
| | Bắt đầu từ C1 | ~30–45 giờ |

---

## 9. Những gì cố ý KHÔNG dạy

| Không dạy | Lý do |
|---|---|
| Page Object Model dạng class | framework tham chiếu không dùng. Repo dùng hàm. |
| OCR / so sánh ảnh / visual regression | framework thật không dùng để đọc canvas. |
| iframe, nhiều tab, mobile emulation, Firefox/WebKit | Không xuất hiện trong repo (chỉ Chromium). |
| Chạy song song nhiều worker | framework thật cố ý dùng `workers: 1`, vì một session dùng chung. |
| Kết nối thật tới framework thật/hệ thống quản lý test case/message queue | Cần SSO, VPN và PAT. Nền tảng mô phỏng các phần này. |
| `prettier` / format tự động | tài liệu quy ước của framework cấm dùng trên repo này. Người học giữ đúng style bằng tay. |

---
