# 03 — Danh mục bài tập (Exercise Catalog)

> **Phase 3.** Đã được duyệt ở Checkpoint 3. Bản này là bản public: không chứa tên hệ thống, mã nội bộ hay code của bộ test tham chiếu.
>
> **Quyết định đã chốt:**
>
> 1. Giao diện nền tảng học bằng **tiếng Việt**. Mock-up mô phỏng ứng dụng doanh nghiệp (Mini Ops) giữ nhãn **tiếng Anh**, giống app thật.
> 2. Viết code bằng **editor trên web** hoặc **VS Code**. Nút Chạy dùng được cho cả hai.
> 3. Chạy **cục bộ trên một máy**, có nhiều tài khoản người học.
> 4. **21 module** (A1–A5, B1–B8, C1–C8). Phase 4 làm trước **bản thử A1 + B1–B3 + C2** (45 bài).
> 5. Lời giải tham khảo mở sau khi pass, hoặc sau 5 lần chạy fail (có xác nhận).
> 6. Capstone (C8) theo kịch bản sát công việc kiểm thử hằng ngày: liên kết đơn bán ↔ đơn mua, cảnh báo, giai đoạn.
>
> Trạng thái thực tế của từng bài trong bản thử nằm trong `platform/exercises/`. Một số chi tiết được điều chỉnh khi dựng, xem mục [Ghi chú bản thử](#ghi-chú-bản-thử).

---

## Mục lục

1. [Cách đọc danh mục](#1-cách-đọc-danh-mục)
2. [Cấu trúc một bài tập](#2-cấu-trúc-một-bài-tập)
3. [Danh mục mock-up](#3-danh-mục-mock-up)
4. [Category A — TypeScript / JavaScript](#4-category-a--typescript--javascript)
5. [Category B — Playwright chuẩn](#5-category-b--playwright-chuẩn)
6. [Category C — Framework & Canvas](#6-category-c--framework--canvas)
7. [Kiểm tra độ phủ: mọi lệnh đều được luyện](#7-kiểm-tra-độ-phủ-mọi-lệnh-đều-được-luyện)
8. [Bài kiểm tra xếp lớp (placement quiz)](#8-bài-kiểm-tra-xếp-lớp-placement-quiz)
9. [Thống kê](#9-thống-kê)

---

## 1. Cách đọc danh mục

- **Mã bài** có dạng `<module>-<số>`, ví dụ `C2-03`.
- **Loại bài:**
  - **I** (Isolated): luyện riêng **một** lệnh mới.
  - **K** (Kết hợp): ghép lệnh mới với lệnh đã học.
  - **T** (Tổng hợp): bài cuối module, là **mastery gate** và phải pass 2 lần liên tiếp.
  - **D** (Debug): code cho sẵn đang fail, người học đọc log rồi sửa. Loại này luyện đúng kỹ năng
    "biết fail ở đâu".
- **Kiểm tra ẩn** là những điều hệ thống kiểm tra thêm sau khi test của người học chạy xong. Test pass
  mà kiểm tra ẩn fail thì bài vẫn bị tính là fail.
- **Luật tĩnh** là những điều kiện trên code: bắt buộc hoặc cấm dùng một lệnh nào đó.
- **Bẫy** là cái bẫy mà mock-up cố ý đặt sẵn, để lỗi sai điển hình lộ ra trong log.
- Nhãn **[A] / [B] / [C]** cho biết nhóm kiến thức của lệnh. Trong đề bài và trong bảng kết quả, mỗi
  lệnh đều được gắn nhãn này.

---

## 2. Cấu trúc một bài tập

Mỗi bài là một thư mục trong project luyện tập. Cấu trúc chi tiết sẽ chốt ở Phase 4.

```
exercises/<module>/<id>/
├── lesson.vi.md       đề bài + gợi ý (tiếng Việt), neo vào code app thật thật (file:line)
├── starter.spec.ts    file khởi đầu, có chỗ // TODO (tiếng Anh)
├── checks.ts          kiểm tra ẩn: chạy sau spec của người học, đọc trạng thái mock-up qua API riêng
├── rules.json         luật tĩnh, ví dụ { "require": ["pressSequentially"], "forbid": ["waitForTimeout"] }
├── mock.json          mock-up dùng cho bài + tham số (độ trễ, dữ liệu, bẫy bật/tắt)
└── solution.spec.ts   lời giải tham khảo, chỉ mở sau khi pass hoặc sau 5 lần fail (có xác nhận)
```

**Bảng kết quả khi nhấn ▶ Chạy** gồm:

1. trạng thái từng `test.step` (✔ / ✘ / ⏭);
2. `file:line` bị lỗi, đánh dấu ngay trong editor;
3. error gốc của Playwright (tiếng Anh);
4. **loại lỗi + giải thích tiếng Việt + gợi ý**, theo bảng phân loại ở mục 3.3 của tài liệu 02;
5. screenshot lúc fail, console log của trang, nút mở trace;
6. kết quả từng kiểm tra ẩn;
7. lịch sử các lần chạy.

---

## 3. Danh mục mock-up

Mỗi mock-up là một màn hình nhỏ do server luyện tập phục vụ tại `/mock/<id>`. Một tham số `?scenario=`
bật hoặc tắt từng bẫy. "Mini Ops" (M20) ghép các mock-up lại thành một app nhỏ.

| ID | Tên mock-up | Mô phỏng phần nào của app thật | Bẫy có thể bật |
|---|---|---|---|
| M00 | *(không UI)* Data sandbox | API giả trả dữ liệu, dùng cho nhóm A | trả chậm ngẫu nhiên, đôi khi lỗi 500 |
| M01 | Welcome page | trang chủ sau khi boot | title đổi sau khi boot xong |
| M02 | Dashboard widgets | `app-widget-container`, `.widget-header__title` | tên widget trùng tiền tố ("Sales Orders" và "Sales Orders Archive"), không có test id |
| M03 | Two-step login | Duende username-first → password (`auth/login.setup.ts`) | nút Login không có `type`, có nút Cancel đứng cạnh |
| M04 | Advanced Filter modal | `.rule-entry`, typeahead property, operator dropdown, checkbox multi-select | **typeahead bỏ qua `fill()`**; Save bị disable khi rule chưa bind; Escape đóng cả modal |
| M05 | Static details panel | bảng `th`/`td`, tab `span.detail-tabs-area__tabs--title`, alert card | section thu gọn `display:none`; nhãn rút gọn `--title__truncated` |
| M06 | Slow & flaky UI | điều hướng nuốt click đầu, skeleton, giá trị đến chậm | click đầu vô tác dụng; giá trị cập nhật sau 3–10 s; giá trị "nhấp nháy" |
| M07 | Noisy page | fixture `problems` | console error có chủ đích, HTTP 500 từ một request phụ, lỗi "đã biết, bỏ qua được" |
| M08 | Session app | token trong **sessionStorage**, `APP_CONFIG`, API cần bearer | session hết hạn; trang "auth-callback" trước khi vào app |
| M09 | Live feed page | WebSocket kiểu SignalR (`0x1e`), REST mock | frame handshake/keepalive; dữ liệu chỉ đến sau lần điều hướng đầu |
| M10 | Settings panel & roles | `.fixed-shell-section__user-settings`, đổi role làm app reload và cấp token mới | menu role mount trễ; token mới đến sau khi picker đã đổi chữ |
| M11 | Canvas grid | `lib-canvas-data-sheet canvas`, header DOM, 25 px/hàng, pagination | canvas hiện trước khi vẽ; click vào vùng trống mở panel "Please select a row"; scale khác 1 làm lệch toạ độ |
| M12 | Canvas grid + panel + feed | M11 + details panel động + WebSocket chỉ đẩy các cột đang hiển thị | panel không tự cập nhật; feed thiếu thuộc tính khi chưa thêm cột |
| M13 | Small canvas table | bảng canvas không phân trang (kiểu Admin → Users, Detailed Stock) | zebra stripe; thanh cuộn ngang vẽ trong canvas |
| M14 | Dashboard picker | picker + dashboard có widget lấy từ API | sau khi đổi, dashboard cũ **vẽ đè lại** sau vài giây |
| M15 | Shared filter & columns | bộ lọc và cột **lưu phía server, dùng chung** | rule cũ sẵn có ("Material Number Contains 1020"); cột lặp nếu thêm hai lần |
| M16 | Row actions | context menu "Show Actions", menu `Suggested_…`, mục khoá theo role | menu render lại khi feed cập nhật (phần tử bị detach) |
| M17 | Action dialog | `modal-container:has(.action-layout)`, spinner `.action-layout__loading`, toast | **Submit hiện trước khi form sẵn sàng**; toast cũ còn sót; một số "Reason" bị từ chối |
| M18 | Seeding backend | endpoint "publish" giả lập message queue + enrichment | đơn mới hiện sau 10–40 s; alert tính lại mỗi pass; pipeline "báo thành công nhưng không produce" |
| M19 | Colour table | Inventory Projection: bảng HTML mang nghĩa bằng màu nền + legend | màu đổi theo theme, không được hard-code |
| M20 | **Mini Ops** | ghép M03, M08, M10, M11–M18 | tất cả các bẫy trên, bật theo kịch bản |

Mock-up có **API kiểm tra riêng** (`/__check/...`) cho `checks.ts`, ví dụ "bộ lọc hiện tại của widget
là gì", "action nào đã được gọi trên đơn nào". Spec của người học **không được gọi** API này: luật
tĩnh cấm chuỗi `__check`.

---

## 4. Category A — TypeScript / JavaScript

Bài nhóm A chạy trên Playwright Test **không mở trình duyệt**. Người học viết hàm trong
`src/<module>.ts` và một spec gọi hàm đó bằng `test` + `expect`. Kiểm tra ẩn chạy một bộ test riêng với
dữ liệu khác, để chống trường hợp viết code chỉ đúng với ví dụ.

### A1 — Giá trị, biến và điều kiện

| Mã | Loại | Lệnh mới | Đề bài (tóm tắt) | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| A1-01 | I | `const`, `let`, `console.log` | Khai báo `run = 'MV6BQ02C3W'` và `index = 1`, in ra. Đổi `index` → giải thích vì sao `const` báo lỗi. | phải có ≥1 `const` và 1 `let` |
| A1-02 | I | kiểu cơ bản, `typeof` | Đoán kiểu của 6 giá trị (có `null`, `undefined`), kiểm chứng bằng `expect(typeof x).toBe(...)` | |
| A1-03 | I | template literal | Tạo `` `${run}${index}SOTST` `` | so với 5 cặp dữ liệu ẩn |
| A1-04 | I | `=== !== && \|\| !` | Viết `isEligible(stage, isPrioritized)`: đúng khi stage khác `Delivered` và chưa prioritized | 8 trường hợp ẩn |
| A1-05 | I | `if / else`, ternary | `orderSuffix(type)` trả `SO` / `PO` / `PR` cho `sales` / `purchase` / `process`, còn lại báo lỗi | |
| A1-06 | **T** | tổng hợp | `orderNumber(run, index, type)` theo convention app thật `${RUN}<index><SO\|PO\|PR>TST`; `STTST` cho stock transfer | 12 trường hợp ẩn, pass 2 lần |

### A2 — Hàm, object, mảng và vòng lặp

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| A2-01 | I | `function`, `return`, tham số mặc định | `formatDate(d, sep = '-')` | |
| A2-02 | I | arrow function | Viết lại A2-01 bằng `=>` | require `=>` |
| A2-03 | I | object literal, `.` / `[]` | Tạo `rule = { property, operator, value }`, đọc `rule['property']` | |
| A2-04 | I | mảng, `.length`, `push` | Danh sách 3 `FilterRule`, thêm 1, đếm | |
| A2-05 | I | `for…of`, `break`, `continue` | Tìm rule đầu tiên có `operator` là `'Is not'` | forbid `.find` (để luyện vòng lặp) |
| A2-06 | I | `for` có chỉ số, chạy ngược | Xoá mọi rule có property trong danh sách, **chạy ngược** để không nhảy cóc | dữ liệu ẩn có 2 phần tử liên tiếp cần xoá, nên chạy xuôi sẽ fail |
| A2-07 | **T** | tổng hợp | `describeFilterRule(rule)` → `Material Number Contains 1020`, giống helper thật; mảng giá trị được nối bằng `, ` | so khớp đầu ra với hàm thật trên 10 rule |

### A3 — Hàm nâng cao và xử lý dữ liệu

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| A3-01 | I | `map` | Chuẩn hoá danh sách nhãn: `trim` + gộp khoảng trắng | |
| A3-02 | I | `filter`, `find`, `includes` | Lọc alert theo severity; tìm alert theo code | |
| A3-03 | I | `some`, `every` | `hasAll(alerts, codes)` | |
| A3-04 | I | destructuring (cả trong tham số) | `({ dashboard, keyField, order }) => …` | require destructuring trong tham số |
| A3-05 | I | spread, rest parameter | Gộp `defaults` với `spec`; `has(...codes)` | |
| A3-06 | I | `?.`, `??` | Đọc `/out of (\d+)/.exec(info)?.[1] ?? 0` cho 5 chuỗi, có chuỗi rỗng | |
| A3-07 | I | `Object.entries / fromEntries` | Mảng cặp `[label, value]` → object | |
| A3-08 | I | `Map`, `Set` | Gom feed rows theo `documentId`, cái mới nhất thắng; lấy giá trị khác nhau | |
| A3-09 | I | regex có neo | `exactTitle(title)` trả regex `^\s*title\s*$` có escape ký tự đặc biệt | "Sales Orders" không được khớp "Sales Orders Archive" |
| A3-10 | I | closure, hàm trả về hàm | `has('PEND-CONF','PEND-OVERDUE')` trả về predicate | |
| A3-11 | **T** | tổng hợp | Từ "dump" của details panel + alert: viết `toRecord`, `has`, `describeAlerts` → `LATE (High), DUE-SOON (Medium)` | dữ liệu ẩn, pass 2 lần |

### A4 — Bất đồng bộ: Promise, async/await, lỗi

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| A4-01 | I | Promise, `setTimeout` | Viết `delay(ms)` trả về Promise | đo thời gian thực tế |
| A4-02 | I | `async` / `await` | Gọi `fetchOrder()` của M00, in kết quả | |
| A4-03 | **D** | quên `await` | Code cho sẵn in ra `Promise { <pending> }` và assertion sai. Tìm và sửa. | luật: mọi lời gọi tới M00 đều phải `await` |
| A4-04 | I | `try / catch`, `throw new Error` | Bắt lỗi 500 từ M00, ném lỗi có thông điệp **nêu nguyên nhân** | thông điệp phải chứa mã đơn |
| A4-05 | I | `finally` | Cleanup phải chạy cả khi lỗi, kiểu `restoreQuietly` | kiểm tra ẩn: "cleanup đã được gọi" |
| A4-06 | I | `Promise.all` | Lấy 3 đơn song song, tổng thời gian < 1,5 × đơn chậm nhất | |
| A4-07 | I | `Promise.race` | "Cái nào đến trước": username-first hay classic form (giả lập) | |
| A4-08 | **T** | tổng hợp | `retryUntil(fn, { timeout, interval })`: bản tự chế của `toPass`; ném lỗi cuối cùng kèm số lần thử; cleanup luôn chạy | M00 chế độ "đúng ở lần thứ 4"; chế độ "không bao giờ đúng" phải fail đúng hạn ±10 % |

### A5 — TypeScript cho người đọc code app thật

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| A5-01 | I | type annotation | Thêm type cho 5 hàm ở A1–A3 | `tsc --noEmit` sạch, cấm `any` |
| A5-02 | I | `type` / `interface`, `?` | Định nghĩa `FilterRule`  | |
| A5-03 | I | union / literal | `rules: FilterRule[] \| 'keep'`, xử lý cả hai nhánh | |
| A5-04 | I | `Record`, `Partial`, `Promise<T>` | Chữ ký `rowDetailValues(): Promise<Record<string,string>>`; builder `(spec: Partial<SalesOrderSpec>)` | |
| A5-05 | I | `enum` | `enum Role { Super = 'Super Role', … }`  | |
| A5-06 | I | `as const`, `keyof typeof` | Catalogue `ALERT` + type `AlertCode`; gọi sai code phải báo lỗi **lúc biên dịch** | bài có một dòng sai cố ý, phải bị `tsc` bắt |
| A5-07 | I | type guard `x is T` | `.filter((id): id is string => !!id)` | |
| A5-08 | **D** | đọc lỗi `tsc` | 6 lỗi type cho sẵn, sửa từng cái theo thông điệp | |
| A5-09 | I | `import / export / import type`, alias | Tách module, import qua `@lib/alerts` (cấu hình `tsconfig.json` paths) | luật: import qua alias, không dùng `../../` |
| A5-10 | **T** | tổng hợp | Module `alerts.ts` mini: `ALERT`, `AlertCode`, `RowAlert`, `expectAlert(alerts, code, order)` dùng `expect` có thông điệp; spec import qua alias | `tsc` sạch; 8 trường hợp ẩn, có trường hợp sai level / sai wording |

---

## 5. Category B — Playwright chuẩn

Từ đây spec chạy trên trình duyệt (Chromium, viewport 1280×720, `deviceScaleFactor: 1`), dùng
`baseURL` trỏ vào server luyện tập.

### B1 — Project Playwright và test đầu tiên (M01)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B1-01 | I | `pnpm test`, cấu trúc project | Chạy spec mẫu, mở HTML report, trả lời 3 câu: report nằm đâu, test mất bao lâu, có screenshot không | quiz |
| B1-02 | I | `test(...)`, `page.goto('/')` | Viết test đầu tiên mở M01 | phải dùng đường dẫn tương đối (dựa vào `baseURL`) |
| B1-03 | I | `expect(page).toHaveTitle / toHaveURL` | Kiểm tra title sau khi boot | bẫy: title đổi sau 1 s, web-first assertion tự chờ |
| B1-04 | I | config `timeout`, `expect.timeout`, `screenshot`, `trace` | Sửa config để giữ trace khi fail, rồi cố ý làm fail và mở trace | quiz về trace viewer |
| B1-05 | I | CLI `--headed`, `--ui`, `--grep` | Chỉ chạy test có tag `@smoke` | |
| B1-06 | **T** | tổng hợp | Spec 2 test cho M01: title, URL, một heading; config có `retain-on-failure` | pass 2 lần |

### B2 — Locator: tìm phần tử khi không có test id (M02)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B2-01 | I | `page.locator(css)`: tag, class | Tìm `app-widget-container` | |
| B2-02 | I | attribute selector `[id^=…]`, `:visible` | Mọi nút có id bắt đầu `Suggested_` và đang hiển thị | |
| B2-03 | I | `getByRole(role, { name, exact })` | Nút "Actions"; heading "Sales Orders" | luật: require `getByRole` |
| B2-04 | I | `getByText`, `getByPlaceholder` | Tiêu đề modal; ô tìm kiếm | |
| B2-05 | **D** | strict mode violation | `getByText('Sales Orders')` khớp 2 phần tử. Đọc log, sửa bằng `exact` hoặc regex có neo | |
| B2-06 | I | `.filter({ hasText })` với regex có neo | Chỉ widget "Sales Orders", không lấy "Sales Orders Archive" | |
| B2-07 | I | `.filter({ has: locator })` | Container **có** một `.widget-header__title` khớp tên (đúng như helper `widget()`) | |
| B2-08 | I | locator lồng (scope) | Nút funnel **bên trong** widget thứ hai | luật: không dùng `.nth()` |
| B2-09 | I | `.first() / .nth()`, `count()` | Đếm số widget; lấy widget đầu tiên. Giải thích khi nào `nth` là nguy hiểm. | |
| B2-10 | I | `locator.or()` | Menu có hai trạng thái: có item, hoặc "No available actions" | |
| B2-11 | **T** | tổng hợp | Viết hàm `widget(page, title)` của riêng bạn và dùng nó để tìm funnel, tiêu đề và pagination của 3 widget | ẩn: dashboard đổi thứ tự widget, nên code dựa vào vị trí sẽ fail |

### B3 — Thao tác người dùng (M03, M04)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B3-01 | I | `click()` | Nhấn "Next" ở bước username (M03) | |
| B3-02 | I | `fill()` | Điền username, password | |
| B3-03 | **D** | nút không có `type` | `locator('[type=submit]')` không khớp gì. Sửa bằng `getByRole('button', { name: 'Login', exact: true })` | bẫy: có nút Cancel cạnh đó |
| B3-04 | I | `keyboard.press('Enter')`, `press` | Submit bằng Enter khi form không có nút | |
| B3-05 | I | **`pressSequentially`** | Typeahead property ở M04: `fill()` không mở danh sách, chỉ gõ từng phím mới mở | luật: require `pressSequentially`; ẩn: rule thật sự đã bind |
| B3-06 | **D** | `fill` vs `pressSequentially` | Spec dùng `fill()` bị timeout chờ option. Đọc log, sửa, giải thích. | |
| B3-07 | I | `check()` | Tick 2 giá trị ("A301", "A310") trong cùng một rule (multi-select) | ẩn: counter "Select All (2/…)" |
| B3-08 | I | `click({ button: 'right' })`, `dblclick()`, `hover()` | Mở context menu và tooltip trên M02 | |
| B3-09 | I | `keyboard.press('Escape')` | Đóng menu. Quan sát: Escape trong M04 **đóng cả modal** và mất rule chưa lưu | quiz |
| B3-10 | I | `isVisible()`, `isEditable()` | Chỉ điền username khi ô đó còn sửa được (trang SSO điền sẵn username và khoá ô đó lại) | |
| B3-11 | **T** | tổng hợp | Login hai bước → mở Advanced Filter → thêm rule `Material Number Contains 1020` (typeahead) và rule multi-select → Save | ẩn: server ghi nhận đúng 2 rule; pass 2 lần |

### B4 — Assertion (M05)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B4-01 | I | `toBeVisible`, `toHaveCount` | Panel hiện ra; có đúng 7 tab | |
| B4-02 | I | `toHaveText` vs `toContainText` | So sánh hai lệnh trên tiêu đề panel, giải thích khác biệt | |
| B4-03 | I | `toHaveClass`, `toBeEnabled`, `toBeChecked`, `toHaveValue`, `toBeAttached` | Tab đang chọn có class `selected`; nút Submit enabled; ô có giá trị | |
| B4-04 | I | `.not` | Không còn cảnh báo PEND-OVERDUE | |
| B4-05 | I | đọc giá trị: `innerText`, `textContent`, `allInnerTexts` | Đọc danh sách tên tab | |
| B4-06 | I | value assertion `toBe / toEqual / toContain / toMatch` | So sánh mảng tab đọc được với mảng mong đợi | |
| B4-07 | I | thông điệp lỗi `expect(x, 'why')` | Viết lại 3 assertion với thông điệp **nêu nguyên nhân** | luật: mọi `expect` phải có message |
| B4-08 | **D** | web-first vs value | `expect(await loc.isVisible()).toBe(true)` fail ngẫu nhiên. Sửa thành `await expect(loc).toBeVisible()` và giải thích | chạy 5 lần, cả 5 phải pass |
| B4-09 | I | `expect.soft` | So sánh 6 trường của panel với dữ liệu mong đợi, báo **tất cả** chỗ sai một lần | ẩn: dữ liệu có 2 chỗ sai, log phải liệt kê cả 2 |
| B4-10 | I | collapsed section `display:none` | `getByRole('row', …)` không thấy hàng trong section thu gọn. Đọc bằng CSS + `toBeAttached` | |
| B4-11 | **T** | tổng hợp | Viết `expectAlert(alerts, code)` đọc từ M05 + kiểm tra Details: 5 assertion có message, 1 `expect.soft` | pass 2 lần |

### B5 — Chờ và retry (M06)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B5-01 | I | auto-waiting, `actionTimeout` | Quan sát click đợi nút enabled; đổi `actionTimeout` để thấy lỗi | quiz |
| B5-02 | I | `locator.waitFor({ state })` | Chờ skeleton biến mất (`state: 'detached'`) | |
| B5-03 | **D** | click bị "nuốt" | Link điều hướng không ăn ở lần click đầu. Spec fail vì URL không đổi. | |
| B5-04 | I | **`toPass`** | Sửa B5-03: `expect(async () => { click; expect URL (3 s) }).toPass({ timeout: 20_000 })`, giống `clickUntilNavigated` | luật: require `toPass` |
| B5-05 | I | **`expect.poll`** | Giá trị "Active Stage" đổi sau 3–10 s. Poll đến khi bằng `Order Confirmed` | luật: forbid `waitForTimeout` |
| B5-06 | I | `intervals`, `message` của poll/toPass | Đặt interval hợp lý, thông điệp có trạng thái cuối cùng | ẩn: message xuất hiện trong log khi chế độ "không bao giờ đúng" |
| B5-07 | **D** | `waitForTimeout(5000)` | Spec dùng sleep cố định: lúc pass, lúc fail. Thay bằng điều kiện chờ | chạy 5 lần với độ trễ ngẫu nhiên |
| B5-08 | I | `page.waitForURL` | Chờ rời trang `/auth-callback` | |
| B5-09 | I | kiểm tra phủ định cần **giữ** | "Status không đổi trong 10 s": thấy vì sao `not.toBeVisible()` pass ngay lập tức, rồi tự viết `holdsFor` | ẩn: chế độ "đổi ở giây thứ 6" phải bị bắt |
| B5-10 | **T** | tổng hợp | Điều hướng khó + chờ dữ liệu + kiểm tra phủ định, không có sleep cố định | 3 kịch bản độ trễ; pass 2 lần |

### B6 — Tổ chức test và fixture (M07, M20 bản rút gọn)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B6-01 | I | `test.describe(title, { tag }, fn)`, tag | Nhóm 2 test, tag `@smoke` và `@case:9001` | ẩn: reporter đọc được tag |
| B6-02 | I | **`test.step`** (trả về giá trị) | Chia test thành "Step 1…", "Step 2…"; step 1 trả về mã đơn | ẩn: report có đúng tên step |
| B6-03 | I | `beforeAll / beforeEach / afterEach` | Chuẩn bị dữ liệu một lần, mở trang trước mỗi test | |
| B6-04 | I | `test.use`, `test.setTimeout`, `test.skip` | Bật trace cho riêng file này; tăng timeout; skip có điều kiện | |
| B6-05 | I | `test.info()`: `attach`, `outputPath` | Đính screenshot tên `step-3 — panel opened` | ẩn: attachment đúng tên |
| B6-06 | I | **`base.extend`**: fixture mới | Fixture `problems` thu console error, page error, HTTP ≥ 400 (M07) | |
| B6-07 | I | override fixture có sẵn | Override `context` để chèn một init script | |
| B6-08 | I | danh sách "noise" bỏ qua được | Viết `significant()` lọc lỗi đã biết bằng regex, mỗi regex có comment lý do | ẩn: lỗi thật vẫn bị bắt |
| B6-09 | I | project `dependencies` | Project `setup` chạy trước `chromium` | |
| B6-10 | **T** | tổng hợp | File `fixtures.ts` riêng export `test`, `expect`, `attachStepShot`; spec import qua `@fixtures`, có step, tag, kiểm tra `significant(problems.*)` cuối test | M07 có 1 lỗi thật (phải fail) và 2 lỗi noise (phải bỏ qua) |

### B7 — Đăng nhập và lưu session (M03, M08)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B7-01 | I | `context.storageState({ path })` | Đăng nhập một lần, lưu `.auth/practice.json` | |
| B7-02 | I | `use: { storageState }` | Test sau không cần đăng nhập lại | ẩn: server đếm số lần login = 1 |
| B7-03 | **D** | sessionStorage bị mất | Token nằm trong sessionStorage nên storageState không giữ được. Test bị đẩy về trang login. | |
| B7-04 | I | `page.evaluate` đọc sessionStorage + `context.addInitScript` ghi lại | Sửa B7-03  | |
| B7-05 | I | `page.waitForFunction` | Chờ `window.APP_CONFIG` xuất hiện và `app-root` có con | |
| B7-06 | I | "đã render ≠ đã đăng nhập" | Chờ một response API **có header Authorization** (`page.on('response')`) | |
| B7-07 | **T** | tổng hợp | Project `setup` + `login.setup.ts` mini: tái dùng session nếu còn hạn, nếu không thì đăng nhập; lưu cả storageState và sessionStorage | session hết hạn giữa chừng → setup phải tự đăng nhập lại |

### B8 — Trình duyệt và mạng (M09, M19)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| B8-01 | I | `page.evaluate` (hai runtime) | Đọc `document.title` trong trình duyệt. **D**: dùng biến Node trong evaluate → lỗi | |
| B8-02 | I | tham số cho evaluate | Truyền `host` vào evaluate như `accessToken()` | |
| B8-03 | I | `locator.evaluateAll` | Đọc toàn bộ cặp th/td trong một lượt, giống `rowDetailValues` | |
| B8-04 | I | `getComputedStyle` | Đọc màu nền ô và legend ở M19, so màu ô với legend (không hard-code) | ẩn: theme đổi màu |
| B8-05 | I | `page.on('console' / 'pageerror' / 'response')` | Ghi log các response ≥ 400 | |
| B8-06 | I | `page.request.get` + bearer | Gọi REST mock bằng token lấy từ sessionStorage | |
| B8-07 | I | **`page.on('websocket')` + `framereceived`** | Thu các frame, tách theo `0x1e`, parse JSON, bỏ handshake/keepalive | |
| B8-08 | **D** | gắn listener quá muộn | Listener gắn **sau** `goto` nên không thấy frame nào. Sửa thứ tự. | |
| B8-09 | I | `framesent` | Đọc `$filter` mà trang gửi lên socket (giống helper đọc subscription của framework) | |
| B8-10 | **T** | tổng hợp | `captureFeedRows(page)` của riêng bạn: trả `{ rows, reset }`, theo `documentId`, mới nhất thắng | ẩn: feed gửi lại một document với giá trị mới |

---

## 6. Category C — Framework & Canvas

Project luyện tập có `practice-utils/` với **tên và chữ ký giống app thật**. Trong mỗi module, bài **I**
cho người học tự cài phiên bản đơn giản; bài **K/T** dùng phiên bản có sẵn. Đề bài có liên kết tới
hàm thật trong framework tham chiếu  để so sánh.

Tất cả bài C chạy trên **M20 Mini Ops** với kịch bản phù hợp.

### C1 — Nền móng app thật

| Mã | Loại | Lệnh mới [C] | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C1-01 | I | `test` / `expect` từ `@fixtures` | Đổi import từ `@playwright/test` sang `@fixtures`; giải thích vì sao app thật làm vậy | luật: forbid import `@playwright/test` trong spec |
| C1-02 | I | `automatedOn(...)` | Khai báo spec chỉ chạy trên `practice-test`; chạy với env khác để thấy lỗi | |
| C1-03 | I | `openAuthenticatedApp` (tự cài) | `goto('/')` → chờ shell + response có bearer → chờ nav/main; reload một lần nếu không boot | ẩn: kịch bản "boot treo lần đầu" |
| C1-04 | I | `switchRole` (tự cài) | Mở settings → chọn role → **chờ token mới** → chờ picker hiện đúng role; trả về role cũ | bẫy M10: picker đổi chữ trước khi token đổi; ẩn: API gọi ngay sau đó phải dùng role mới |
| C1-05 | I | `enum Role`, `patience(ms)` | Dùng `Role.Super`; `patience` giảm thời gian chờ khi `E2E_FAST=1` | |
| C1-06 | I | `attachStepShot(page, step, name)` | Đính bằng chứng cho step 2 và 3 | ẩn: tên `step-<id> — …` |
| C1-07 | I | `restoreQuietly(fn, what)` | Cleanup lỗi không được che lỗi chính; phải có `console.warn` | ẩn: lỗi chính vẫn là lỗi được báo |
| C1-08 | **D** | thứ tự khung spec | Spec thiếu `significant(problems…)` và gọi `switchRole` trước `openAuthenticatedApp` | |
| C1-09 | **T** | tổng hợp | Spec khung chuẩn: `automatedOn` → `openAuthenticatedApp` → `switchRole(Role.Super)` → 2 `test.step` có `attachStepShot` → `finally` + `restoreQuietly` → `significant(problems.*)` | checklist convention (xem C7) + pass 2 lần |

### C2 — Tương tác Canvas (M11)

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C2-01 | I | [B] `locator('canvas').boundingBox()` | In ra `{x, y, width, height}`; vẽ (trên giấy) hàng 0 nằm ở đâu | quiz |
| C2-02 | **D** | [B] `locator.dblclick()` trên canvas | Grid lọc còn 1 hàng; dblclick vào **tâm** canvas rơi vào vùng trống, panel hiện "Please select a row" | |
| C2-03 | I | [B] `page.mouse.dblclick(x, y)`, công thức `box.x + 120, box.y + 15 + row * 25` | Mở hàng 0, rồi hàng 2 | ẩn: hàng được mở đúng chỉ số |
| C2-04 | I | xác minh qua DOM | Sau dblclick, chờ header panel **không còn** "Please select a row" (`expect.poll` + regex `^(?!please select)`) | |
| C2-05 | **D** | canvas hiện trước khi vẽ | Click ngay khi canvas visible → trúng canvas trống. Sửa bằng `waitForGridBody` + retry `toPass` | kịch bản vẽ trễ 2–6 s |
| C2-06 | I | [C] `waitForNoSkeleton`, `waitForGridBody` (tự cài) | Trả `true` nếu đã vẽ, `false` nếu "No results were found"; báo `absent` nếu không thấy widget | 3 kịch bản: painted / empty / absent |
| C2-07 | I | [B] `deviceScaleFactor` + viewport | Chạy với scale 1.25 → click lệch hàng. Sửa config, giải thích | |
| C2-08 | I | [B] `mouse.click(..., { button: 'right' })` | Mở context menu, chờ link "Show Actions", click **bên trong** retry (menu có thể bị detach) | bẫy M16: menu render lại |
| C2-09 | I | [B] `mouse.move`, `mouse.wheel`, [C] `parkPointer` | Cuộn canvas xuống và sang phải để chụp phần ẩn; dời chuột khỏi header để popover không che | |
| C2-10 | I | [C] `openGridRow` / `openFirstRow` (tự cài) | Ghép C2-03 → C2-06 thành `openGridRow(page, scope, row)` | so sánh với helper có sẵn trong `@utils/grid` |
| C2-11 | **T** | tổng hợp | Grid 8 hàng: mở hàng 3, xác minh panel đúng mã đơn; right-click hàng 1 → "Show Actions" → menu mở | kịch bản trễ ngẫu nhiên + menu detach; pass 2 lần |

### C3 — Đọc dữ liệu Canvas (M12, M13)

| Mã | Loại | Lệnh mới [C] | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C3-01 | I | `rowDetailValue(page, label)` | Đọc "Sales Order Number" sau khi mở hàng | |
| C3-02 | I | `rowDetailValues(page)` | Đọc cả panel thành object trong **một lượt** `evaluateAll` | |
| C3-03 | I | `expandRowDetailSections` + đọc trường trong section thu gọn | Trường "Freight Order Number" nằm trong section đóng: đọc được mà không cần mở; mở chỉ để chụp | |
| C3-04 | I | `openDetailsTab`, `readRowAlerts` | Mở tab Alerts, đọc card thành `{ code, description, severity }`; tab rỗng → `[]` | |
| C3-05 | **D** | panel không tự cập nhật | `expect.poll(() => rowDetailValue(...))` không bao giờ thấy giá trị mới | |
| C3-06 | I | `panelWhen(page, grid, ready, what)` | Sửa C3-05: mở lại hàng mỗi vòng cho đến khi `ready(values)` đúng | |
| C3-07 | I | `captureFeedRows` (bản có sẵn) | Đọc giá trị của một cột từ WebSocket feed | |
| C3-08 | **D** | "payload bị giới hạn theo cột" | Thuộc tính `waiting_stage` không có trong feed vì chưa phải cột hiển thị | |
| C3-09 | I | `totalRowCount` | Đọc "Row 1 - 8 out of 23" → 23; grid không có pagination → 0 (và vì sao 0 là đáng ngờ) | |
| C3-10 | I | `canvasRowCount` (tự cài, `getImageData`) | Đếm hàng trên M13: bỏ qua zebra stripe, cắt thanh cuộn | 3 bảng ẩn: 0 / 2 (có thanh cuộn) / 7 hàng |
| C3-11 | I | "đọc tới khi hai lần đếm bằng nhau" | `activeRoleCount`-style: canvas vẽ trễ, lần đếm đầu là 0 | |
| C3-12 | **T** | tổng hợp | Đọc **cùng** một giá trị bằng 3 cách (panel / feed / đếm hàng), viết comment giải thích chọn cách nào theo thứ tự ưu tiên của app thật | ẩn: cả 3 kết quả đúng; pass 2 lần |

### C4 — Dashboard, bộ lọc và cột (M14, M15)

| Mã | Loại | Lệnh mới [C] | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C4-01 | I | `widget`, `soleGridWidget` | Tìm grid widget duy nhất của dashboard qua API định nghĩa dashboard | |
| C4-02 | **D** | dashboard "đổi rồi bị đổi ngược" | Picker và URL đã đổi nhưng widget là của dashboard cũ | |
| C4-03 | I | `selectDashboard` | Xác minh bằng danh sách widget từ API, giữ ổn định 5 s, nếu không thì reload theo `dashboardId` | |
| C4-04 | I | `openAdvancedFilter`, `addFilterRule`, `saveAdvancedFilter` | Thêm rule có operator `Is not` với 2 giá trị | ẩn: Save chỉ bấm khi enabled |
| C4-05 | I | `readFilterRules`, `describeFilterRule` | Đọc bộ lọc đang lưu **mà không thay đổi** (đóng bằng Escape) | ẩn: bộ lọc server không đổi |
| C4-06 | **D** | `setGridFilter` xoá bộ lọc chung | Spec thay thế bộ lọc, làm mất rule "Material Number Contains 1020" của "đội khác" | ẩn: rule bị mất → fail |
| C4-07 | I | `addGridFilterRules` / `removeGridFilterRules` | Thêm rule, nhận lại danh sách đã thêm, gỡ đúng những rule đó | |
| C4-08 | I | `narrowToRow` → `{ grid, restore }` | Thu hẹp tới một đơn, mở hàng, `restore` trong `finally` | ẩn: bộ lọc trở về như cũ **kể cả khi test fail giữa chừng** |
| C4-09 | I | `openDashboardGrid(page, rules \| 'keep')` | So sánh hai cách gọi; đo thời gian khi vào lại grid lần thứ 2 | |
| C4-10 | I | `addGridColumn` / `removeGridColumn` | Thêm cột "Is Prioritized"; thêm lần 2 không được nhân đôi; gỡ trong `finally` | ẩn: layout cột trở lại như cũ |
| C4-11 | I | `withColumns(...)` | Thêm cột → vào lại grid → đọc feed → luôn gỡ cột | |
| C4-12 | I | `dismissOpenDialogs` | Một modal còn mở chặn mọi click điều hướng. Đóng nó trước khi vào grid. | |
| C4-13 | **T** | tổng hợp | Tìm đơn `…1SOTST` bằng `narrowToRow`, thêm cột, đọc 2 trường (panel + feed), khôi phục **cả** bộ lọc lẫn cột | ẩn: trạng thái server y như trước; pass 2 lần |

### C5 — Row action và dialog (M16, M17)

| Mã | Loại | Lệnh mới [C] | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C5-01 | I | `openRowActionViaContextMenu(page, grid, '#Suggested_…')` | Mở action "Mark as Prioritized" bằng id, không dùng nhãn | luật: action theo id `#Suggested_…` |
| C5-02 | I | `openRowAction` (nút Actions) | Cùng action qua lối thứ hai; trả về mã đơn của hàng | |
| C5-03 | **D** | Submit trước khi form sẵn sàng | Click Submit trong lúc spinner còn quay: không có gì xảy ra, dialog vẫn mở | |
| C5-04 | I | `waitForDialogForm` | Sửa C5-03: chờ `.action-layout__loading` biến mất | |
| C5-05 | I | `actionFormLabels`, `fillActionFormField`, `chooseActionFormValue`, `fillActionFormDate` | Điền form 3 trường | |
| C5-06 | I | `confirmActionSubmit` (Yes) | Xác nhận dialog "Are you sure?" | |
| C5-07 | **D** | toast cũ | Hai action liên tiếp: lần 2 "pass" nhờ toast của lần 1 | ẩn: action 2 không thực sự chạy → fail |
| C5-08 | I | `submitRowAction(page, /toast/)` + `settleToasts` | Sửa C5-07 | |
| C5-09 | I | `submitActionTryingEachReason` | Thử từng "Reason" cho tới khi được chấp nhận | |
| C5-10 | I | `rowActionIds`, `blockedRowActionLabels` + `switchRole` | So sánh action của Super Role và Read Only Role | ẩn: danh sách khớp ma trận quyền của mock |
| C5-11 | **T** | tổng hợp | Kịch bản "đánh dấu ưu tiên một đơn" trên Mini Ops: lọc hàng đủ điều kiện → thêm cột → mở hàng, đọc mã → right-click → Mark as prioritized → poll `Is Prioritized = Yes` → khôi phục (unmark + gỡ cột) | ẩn: đúng đơn được prioritized, trạng thái được khôi phục; pass 2 lần |

### C6 — Dữ liệu test và backend bất đồng bộ (M18)

| Mã | Loại | Lệnh mới [C] | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C6-01 | I | payload builder (`salesOrderItem`, `Partial<>`) | Tạo đơn với `confirmedQuantity: 0` trên nền mặc định | |
| C6-02 | I | `publishTomessage queue` (mô phỏng) | Publish một sales order; hiểu "publish thành công ≠ dữ liệu đã vào app" | |
| C6-03 | **D** | pipeline báo xanh nhưng không produce | Publish "thành công" nhưng đơn không bao giờ xuất hiện. Đọc log kiểm tra sau khi publish | |
| C6-04 | I | `runStamp`, convention mã đơn | Mã đơn duy nhất mỗi lần chạy, ổn định khi worker khởi động lại | |
| C6-05 | I | `seededAlready` / `markSeeded`, `E2E_REUSE_RUN` | Seed một lần trong `beforeAll`; chạy lại với `E2E_REUSE_RUN` để bỏ qua bước seed | ẩn: server đếm số lần publish |
| C6-06 | I | `findSeededOrder` | Chờ tới 3 phút cho đơn xuất hiện; kiểm tra **đúng đơn** sau `toPass` | bẫy: rule bị bỏ làm mở nhầm đơn khác |
| C6-07 | I | `stateWhen` / `openOrderWhen` | Đọc Details + Alerts trong cùng một vòng cho đến khi `ready` | |
| C6-08 | I | `holdsFor` | "Cảnh báo PEND-OVERDUE **không** xuất hiện trong 20 s sau khi confirm" | ẩn: kịch bản xuất hiện ở giây 12 phải bị bắt |
| C6-09 | I | ngân sách thời gian | Tính `test.setTimeout` lớn hơn tổng các lần chờ bên trong (convention app thật) | quiz + luật |
| C6-10 | **T** | tổng hợp | Kịch bản "đơn chờ xác nhận sinh cảnh báo": seed trong `beforeAll` (bỏ qua khi đã seed) → `openOrderWhen` chờ `Pending Confirmation` + 2 cảnh báo `PEND-CONF` và `PEND-OVERDUE` → `expectAlert` ×2 → `attachStepShot` → `restoreQuietly` | độ trễ 10–40 s; pass 2 lần |

### C7 — Báo cáo, test case và convention

| Mã | Loại | Lệnh mới | Đề bài | Kiểm tra ẩn / luật |
|---|---|---|---|---|
| C7-01 | I | [B] Reporter API | Reporter mini in số test pass/fail trong `onEnd` | |
| C7-02 | I | `@case` / `@steps`, worst-wins | Gom kết quả theo case: 3 test cùng `@case:9001`, 1 fail → case fail | ẩn: `results.json` đúng |
| C7-03 | I | step id của test case ≠ thứ tự | Case có step id `4, 8, 6, 9` — gắn `@steps` đúng | quiz |
| C7-04 | I | attachment theo step | Reporter gom `step-<id> — …` theo step | |
| C7-05 | I | phân loại lỗi (triage) | Cho 8 thông điệp lỗi thật (lấy mẫu từ log), xếp vào bucket `infra-unreachable / session-lost / seeding / app-stall / timeout-budget / assertion / unknown` | quiz có chấm |
| C7-06 | **D** | spec vi phạm convention | Sửa spec cho tới khi checklist pass: header (case id, rule, *Out of scope*), `automatedOn`, message nêu nguyên nhân, cleanup trong `finally`, không có tên entity trong `practice-utils/`, `setTimeout` ≥ tổng ngân sách | checklist tự động kiểu linter |
| C7-07 | **T** | tổng hợp | Thêm vào reporter mini: bucket cho từng lỗi + `triage.md` tiếng Việt | ẩn: chạy trên bộ kết quả có sẵn |

### C8 — Capstone (kịch bản sát công việc kiểm thử hằng ngày)

Đề capstone mô phỏng một test case điển hình khi kiểm thử phần **liên kết đơn bán ↔ đơn mua, cảnh báo và giai đoạn xử lý** của một hệ thống quản lý chuỗi cung ứng. Toàn bộ dữ liệu, mã cảnh báo và tên giai đoạn đều là của Mini Ops, không lấy từ hệ thống thật nào.

| Mã | Loại | Đề bài | Đánh giá |
|---|---|---|---|
| C8-01 | **T** | **Test case TC-9100 — "Đơn bán chưa xác nhận được tự liên kết với đơn mua; cảnh báo và giai đoạn được cập nhật"** (đề bài 7 step, tiếng Việt):<br>1. Seed 1 đơn bán chưa xác nhận + 1 đơn mua cùng material và số lượng (`beforeAll`, bỏ qua khi đã seed).<br>2. Mở dashboard *Sales Orders*, thu hẹp tới đơn bán bằng `narrowToRow`, kiểm tra `Active Stage = Pending Confirmation` và có cảnh báo `NO-SUPPLY`.<br>3. Chờ hệ thống tự liên kết (10–40 s): trường `Linked Purchase Order` trên details panel = số đơn mua; cảnh báo `NO-SUPPLY` biến mất (`panelWhen` / `stateWhen`).<br>4. Seed sự kiện "đơn mua đã xuất kho" → giai đoạn của đơn bán chuyển sang `In Transit` (đọc qua cột thêm vào grid + WebSocket feed).<br>5. Chuột phải đơn bán → Show Actions → **Unlink** → form xác nhận (lý do, ghi chú) → chờ toast hoàn tất.<br>6. Kiểm tra `Linked Purchase Order` trống, `NO-SUPPLY` xuất hiện lại, và đơn **không tự liên kết lại** trong 20 s (`holdsFor`).<br>7. Khôi phục bộ lọc và cột đã thêm trong `finally`; bằng chứng `attachStepShot` cho từng step. | kiểm tra ẩn từng step + checklist C7 + **pass 3 lần liên tiếp** + review ở Phase 5 |
| C8-02 | **D** | Một spec dài ~200 dòng có 4 lỗi trộn lẫn (locator sai, thiếu `await`, đọc nhầm toast cũ, thiếu cleanup). Sửa chỉ dựa vào log, screenshot và trace. | đủ 4 lỗi phải được sửa |
| C8-03 | tuỳ chọn | Đọc một spec thật trong bộ test của công ty (chỉ làm trên máy công ty, ngoài nền tảng) và giải thích từng dòng, gắn nhãn [A]/[B]/[C]. | review |

---|---|---|---|
| C8-01 | **T** | "test case Test Case #9100 — Change Request on an unconfirmed order" (đề bài 6 step, tiếng Việt). Seed đơn → chờ hiện ở Sales Orders → đọc Active Stage → right-click → action "Request Change" (form 3 trường) → chờ toast → xác minh trạng thái Change Request trên dashboard thứ 2 → khôi phục mọi thứ | kiểm tra ẩn mọi step + checklist C7 + **pass 3 lần liên tiếp** + review ở Phase 5 |
| C8-02 | **D** | Một spec dài 200 dòng có 4 lỗi trộn lẫn (locator, thiếu await, toast cũ, cleanup thiếu). Sửa chỉ bằng log và trace. | đủ 4 lỗi phải được sửa |
| C8-03 | tuỳ chọn | Đọc một spec **thật** trong framework tham chiếu (ví dụ `tests/handling-units/iteration/70414-main-delivery-single-unit.spec.ts`) và viết giải thích từng dòng, gắn nhãn [A]/[B]/[C] | review |

---

## 7. Kiểm tra độ phủ: mọi lệnh đều được luyện

Mỗi lệnh trong bảng xếp hạng (tài liệu 01) có **ít nhất một bài I hoặc D** và **ít nhất một bài
K/T** dùng lại nó.

| Hạng | Lệnh | Bài luyện riêng | Bài kết hợp / tổng hợp |
|---|---|---|---|
| 1 | `async` / `await` | A4-02, A4-03 | A4-08 → mọi bài B, C |
| 2 | `test` / `describe` / `step` + tag | B1-02, B6-01, B6-02 | B6-10, C1-09, C8-01 |
| 3 | `expect` + message | B4-01 → B4-07 | B4-11, C6-10 |
| 4 | `openAuthenticatedApp` | C1-03 | C1-09 → C8-01 |
| 5 | `switchRole` | C1-04 | C1-09, C5-10, C5-11 |
| 6 | `locator` / `filter` / `getByRole` | B2-01 → B2-08 | B2-11, B3-11 |
| 7 | `toPass` / `expect.poll` | B5-04, B5-05 | B5-10, C2-11, C6-06 |
| 8 | `significant(problems)` | B6-06, B6-08 | B6-10, C1-09 |
| 9 | `automatedOn` | C1-02 | C1-09 → C8-01 |
| 10 | `try/finally` + `restoreQuietly` | A4-05, C1-07 | C4-08, C4-13, C5-11 |
| 11 | `attachStepShot` | B6-05, C1-06 | C1-09, C6-10 |
| 12 | `publishTomessage queue` + `runStamp` + `seededAlready` | C6-02, C6-04, C6-05 | C6-10, C8-01 |
| 13 | `openDashboardGrid` / `widget` / `soleGridWidget` | B2-07, C4-01, C4-09 | C4-13, C5-11 |
| 14 | `setTimeout` / `beforeAll` / `test.use` | B6-03, B6-04 | C6-09, C6-10 |
| 15 | `openFirstRow` | C2-03, C2-10 | C2-11, C3-12, C5-11 |
| 16 | `rowDetailValue(s)` / `panelWhen` | C3-01, C3-02, C3-06 | C3-12, C4-13 |
| 17 | `patience` | C1-05 | C6-10 |
| 18 | `captureFeedRows` + cột / `withColumns` | B8-07, C3-07, C4-10, C4-11 | B8-10, C3-12, C4-13 |
| 19 | `narrowToRow` / `findSeededOrder` / `readFilterRules` | C4-05, C4-08, C6-06 | C4-13, C6-10 |
| 20 | `openRowActionViaContextMenu` + `actionForm*` + `submitRowAction` | C5-01, C5-05, C5-08 | C5-11, C8-01 |
| 21 | `click` / `fill` / `pressSequentially` / `check` / `keyboard.press` | B3-01 → B3-09 | B3-11 |
| 22 | `canvasRowCount` | C3-10, C3-11 | C3-12 |
| 23 | `expect.soft` | B4-09 | B4-11 |
| 24 | `page.mouse.*` + `boundingBox` | C2-01, C2-03, C2-08, C2-09 | C2-11 |
| 25 | `evaluate` / `evaluateAll` | B8-01 → B8-03 | B8-10, C3-02 |
| 26 | `holdsFor` | B5-09, C6-08 | B5-10 |

Không lệnh nào trong bảng chỉ xuất hiện trong bài tổng hợp mà chưa được luyện riêng trước đó.

---

## 8. Bài kiểm tra xếp lớp (placement quiz)

Tuỳ chọn, làm khi đăng nhập lần đầu. Kết quả chỉ để **gợi ý**; người học tự chọn điểm bắt đầu.

| Mốc | Số câu | Ví dụ câu hỏi | Gợi ý lùi nếu |
|---|---|---|---|
| A3 | 6 | Kết quả của `[1,2,3].map(x => x * 2)`? Sửa lỗi trong một vòng `for…of`. | < 4/6 đúng → A1 |
| A5 | 6 | Đoạn code in ra gì khi quên `await`? `finally` chạy khi nào? | < 4/6 → A3 |
| B1 | 6 | `type` và `interface` khác gì? `Partial<T>` làm gì? Đọc chữ ký `openDashboardGrid`. | < 4/6 → A5 |
| C1 | 8 | Web-first assertion khác value assertion ở đâu? `toPass` dùng khi nào? Fixture `use()` làm gì? Locator strict mode? | < 6/8 → B1 |

---

## 9. Thống kê

| Nhóm | Module | Bài I | Bài D | Bài T | Tổng |
|---|---|---|---|---|---|
| A | 5 | 35 | 2 | 5 | 42 |
| B | 8 | 60 | 8 | 8 | 76 |
| C | 8 | 55 | 12 | 8 | 75 *(+ C8-03 tuỳ chọn)* |
| **Tổng** | **21** | **150** | **22** | **21** | **193** *(+1 tuỳ chọn)* |

Mock-up cần dựng: **21** (M00–M20). Các bài C dùng chung M20.

---

---

## Ghi chú bản thử

Khi dựng bản thử, một vài bài được điều chỉnh cho khớp với khả năng thật của mock-up và runner:

- **B1-01 / B1-04**: báo cáo hiển thị ngay trên nền tảng, nên câu hỏi tập trung vào cấu trúc project và trace. Phần "cố ý làm fail để mở trace" là tuỳ chọn, không chấm điểm.
- **B1-06**: bật `retain-on-failure` bằng `test.use` trong spec, vì người học không sửa config chung của project.
- **A1-01**: `console.log` ở cấp module không xuất hiện trong stdout của test, nên được kiểm bằng luật trên code.
- **C2-08**: bẫy "phần tử bị render lại" được mô phỏng bằng grid **tự làm mới mỗi giây và đóng context menu**. Cách này buộc phải retry cả khối "chuột phải + bấm Show Actions".
- **C2-07**: tỉ lệ hiển thị 1.25 được mô phỏng bằng việc app **thu nhỏ grid** khi `devicePixelRatio ≠ 1`, nên công thức 25px click lệch hàng.
