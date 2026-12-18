# Redesign plan: Learn Automation for HTML Canvas

Status: approved direction. Execution architecture is decided in [ADR-001](ADR-001-execution-architecture.md); its proof of concept lives in [`poc/sandbox-runner`](../../poc/sandbox-runner). Full implementation starts after the PoC review.

**Why a redesign.** The first version was a local-only practice server: the public site could not run a single Playwright exercise, the curriculum reached HTML canvas only after ~100 exercises, many exercises depended on a ready-made helper kit instead of teaching the underlying Playwright APIs, and the practice app is being replaced with a new fictional app built from scratch.

### 2.1 Product principles

1. **Write code → Run → watch → understand → improve.** It all happens on the website, with zero installs.
2. **Concept before tool.** Browser, DOM and canvas come before TypeScript, TypeScript comes before Playwright, and Playwright comes before canvas automation.
3. **No black boxes.** Learning content uses only JS/TS and official Playwright. Every "helper" is something the learner **writes themselves** in a "Tự xây tiện ích" lesson, after doing it by hand.
4. **Visual first.** Every hard idea gets an interactive demo the learner can poke: coordinates, scrolling, row hit-testing, WebSocket message flow, raw frame → object → `Map`.
5. **Fewer, better exercises.** Target about 90–110 meaningful exercises instead of 194.
6. **Honest feedback.** Every result comes from real execution. If a run cannot happen (for example the runner is unavailable), the UI says so. It never shows a canned "passed".

### 2.2 Information architecture

```
/                      Dashboard: progress ring, "Tiếp tục bài: …", milestones, roadmap overview
/roadmap               The whole path: parts → modules → lessons, with status per lesson
/learn/:module/:lesson Lesson workspace (see 2.4)
/playground            Free editor: JS sandbox or Playwright run against the app
/app                   The fictional application, for manual exploration (opens in a tab too)
/handbook              API reference cards, each labelled JS/TS · Playwright · Tự xây
/about                 What the platform is, privacy (no accounts, progress stays in your browser)
```

### 2.3 Revised curriculum

There are 6 parts and 22 modules, with 3–5 lessons per module. Each lesson has 1–3 exercises.

| Part | Module | Key ideas | Interactive demo / exercise type | Execution |
|---|---|---|---|---|
| **0 Khởi động** | M0 Cách học ở đây | Editor, Run, hints, solutions, progress | Guided "first run" | JS sandbox |
| **1 Nền tảng web** | M1 Trình duyệt & DOM | HTML → DOM tree, elements and attributes | Live HTML ↔ DOM-tree explorer with a simulated "Inspect" panel | Page sandbox (iframe) |
| | M2 CSS selector | Tag, class, id, attribute, descendant | Selector playground that highlights matches as you type | Page sandbox |
| | M3 JavaScript chạy trên trang | `document.querySelector`, events, `console` | Edit and run JS inside a sandboxed page | Page sandbox |
| | M4 Canvas là gì | Pixels, not elements; why locators find nothing | **Side by side: a DOM table and a canvas grid with the same data**. "Inspect" a cell in each. | Page sandbox |
| | M5 Toạ độ trên Canvas | Origin, x/y, `getBoundingClientRect`, page vs canvas coordinates, devicePixelRatio | **Coordinate playground**: click anywhere, see page/canvas/cell coordinates; toggle DPR | Page sandbox |
| | M6 Canvas grid hoạt động thế nào | Header height, row height, hit-testing, scrolling and virtualisation, data model vs painted pixels | **Grid X-ray**: overlay row bands, scroll and see which rows are drawn, compare the data model with the screen | Page sandbox |
| **2 JS/TS cho automation** | M7 Giá trị, biến, điều kiện, hàm | `const`/`let`, types, template strings, functions | Small functions + tests | JS sandbox (worker) |
| | M8 Object & mảng | Objects, arrays, `map`/`filter`/`find`, `for…of`, destructuring, `Map`/`Set` | Transform grid-row data | JS sandbox |
| | M9 Bất đồng bộ | Promise, `async`/`await`, `try`/`catch`/`finally`, why every Playwright call is awaited | **Animated timeline** of awaited vs non-awaited calls | JS sandbox |
| | M10 TypeScript đủ dùng | Annotations, `interface`/`type`, union, optional chaining, `JSON.parse` with types | Parse and type real-looking feed payloads | JS sandbox + type-check |
| **3 Playwright** | M11 Playwright là gì | Test runner ↔ browser architecture, `test`, `page`, `expect`, first test | **Architecture diagram** that animates one `page.click()` round-trip | **Remote runner** |
| | M12 Locator & assertion | `getByRole`/`getByText`/`getByTestId`/`locator`, strictness, web-first `expect` | Find elements on the app's DOM parts | Remote |
| | M13 Thao tác người dùng | `click`, `fill`, `press`, `check`, auto-wait | Login, filters, forms | Remote |
| | M14 Quan sát & debug | Screenshots, `page.on('console')`, `page.evaluate`, reading errors, trace | Debug exercises: fix broken tests | Remote |
| **4 Canvas automation** | M15 Chuột & bàn phím trên Canvas | `boundingBox`, `page.mouse.click/dblclick/move/wheel`, `keyboard` navigation, computing row centres yourself | Open row N, right-click a row, scroll to row 40 | Remote |
| | M16 Đọc dữ liệu phía sau Canvas | Reading the DOM parts (details panel); `page.evaluate` on app state the app exposes; pixel sampling with `getImageData`; `toHaveScreenshot` | "Which bike is in row 3?" three ways, with the trade-offs | Remote |
| | M17 Network & WebSocket | `page.on('request'/'response')`, `waitForResponse`, `page.route`, `page.on('websocket')`, `framereceived` | **Live message-flow visualiser**: watch frames arrive | Remote |
| | M18 Parse dữ liệu từ feed | Frame text → `JSON.parse` → typed object → `Map` keyed by id; partial updates | **Raw frame → object → Map** step-through demo | JS sandbox, then Remote |
| | M19 Đồng bộ với cập nhật bất đồng bộ | Auto-wait limits, `expect.poll`, `toPass`, `page.waitForFunction`, why `waitForTimeout` is a smell, asserting "stays unchanged" | Live feed that updates late | Remote |
| **5 Tự xây & hoàn thiện** | M20 Tự xây tiện ích | Turn your own repeated code into functions and `test.extend` fixtures: *your* `openRow`, *your* `waitForGridReady`, *your* feed recorder | Refactor exercises | Remote |
| | M21 Debug & xử lý sự cố | Catalogue of real failure shapes: strict-mode, timeout, stale coordinates, race with the feed, wrong frame | "Fix the flaky test" | Remote |
| | M22 Dự án cuối | 2–3 complete end-to-end scenarios from a written test case | Capstone with only acceptance criteria given | Remote |

**Mapping from the existing content**
- **A1–A5 → M7–M10.** Keep the best exercises (about 25), re-theme the data, and drop the A5 "read the kit's signatures" items.
- **B2–B5, B8 → M12–M14, M17, M19.** Keep the techniques; rewrite onto the new app; drop `@fixtures`.
- **B1, B6, B7.** Fold the essentials into M11/M20. `storageState` and project setup become a short M20 lesson.
- **C1–C8 → replaced by M15–M22.** The good *ideas* survive (coordinate clicks, feed capture, pixel counting, debug-the-broken-test). The ready-made kit and its framework-specific conventions (environment gating, message seeding, reporting tags) are dropped.
- **Handbook (222 cards) → about 70 cards** in three labelled groups:
  - JS/TS
  - Playwright, with the package and a link to the official docs
  - Tự xây, a recipe that shows how to build a helper from native APIs and is clearly marked "không phải API của Playwright"

### 2.4 Lesson experience

A three-panel workspace on wide screens:

```
┌──────────────┬────────────────────────────────┬────────────────────────────────┐
│ Roadmap      │ Lesson (step 3 / 7)            │ Editor  [exercise.spec.ts]     │
│ ▸ M15 Chuột  │ ● Mục tiêu                     │  1 import { test, expect } …   │
│   ✓ 15.1     │ ● Khái niệm  ← interactive demo│  …                             │
│   ▶ 15.2     │ ○ Ví dụ từng dòng              │ [▶ Chạy] [↺ Đặt lại] [💡 Gợi ý]│
│   ○ 15.3     │ ○ Lỗi thường gặp               ├────────────────────────────────┤
│              │ ○ Bài tập                      │ Kết quả: steps ✓✓✗ · expected/ │
│              │ [← Trước]   [Tiếp tục →]       │ actual · screenshot · video    │
└──────────────┴────────────────────────────────┴────────────────────────────────┘
```

- **Progressive disclosure.** A lesson is a sequence of short steps (objective → concept → visual/demo → worked example → common mistakes → exercise → recap). "Tiếp tục" reveals the next step. The roadmap panel collapses.
- **Worked examples** are annotated line by line: hovering a line highlights its explanation, and each API shows a badge (JS/TS · Playwright · Tự xây).
- **Exercises**
  - A task statement and the expected result.
  - Checks shown as a checklist.
  - 3 hint levels.
  - A solution with an explanation. It unlocks after 3 failed runs or on demand with a confirmation.
  - Reset to starter.
  - "Bài tiếp theo" once passed.
- **Results panel**
  - A live step timeline: each `test.step`, action and assertion with ✓/✗ and its duration.
  - Expected vs received for failed `expect` calls.
  - A Vietnamese explanation of the error, with a jump to the line.
  - The final screenshot and a short video of the run.
  - Learner `console.log` output.
  - The trace file to download and drop into `trace.playwright.dev`, which needs no install.
- **Mobile and narrow screens.** The panels stack as Lesson → Editor → Result tabs. Reading works everywhere. Coding is best on a laptop, and the site says so politely.
- **Light and dark themes**, with an editor theme that matches.

### 2.5 The fictional application: "Velo Ops"

A **bike-sharing fleet operations console**: stations, bikes, rides and maintenance tickets. It is deliberately far from supply chain, so it inherits nothing from the reference app.

- **Synthetic data.** It is generated by a seeded generator, so every run and every learner sees the same 300 bikes. Bike ids look like `VB-0042`. The stations are fictional ("Ga Hồ Tây", "Cầu Rồng", …). Statuses are Available, In ride, Low battery, Maintenance and Missing. Each bike also has battery %, rides today and last seen.
- **Screens**
  - Login, with roles Viewer, Dispatcher and Admin.
  - The fleet dashboard: KPI tiles plus a **canvas grid** written from scratch. It has its own markup and naming, a virtualised scroll, keyboard navigation and a right-click context menu.
  - A details side panel (DOM).
  - Filters (DOM).
  - Row actions with dialogs: "Send to maintenance" and "Reserve".
  - A live WebSocket feed (battery and status updates; plain JSON, then a batched variant for M18).
  - A deliberately slow-loading mode and a "noisy" mode, for synchronisation and debug lessons.
- **Testability hooks**, taught as such: a `data-testid` on DOM parts, and an optional `window.veloOps.grid` read-only model (like real grid libraries expose). M16 explains when you would and would not have this.
- **Scenario knobs** in the URL or the runner config: row count, paint delay, feed delay, slow API and DPR. Exercises use these to set up traps.
- **Hidden-check events.** The app reports `rowOpened {id}`, `actionSubmitted {…}` and similar to the runner, so a check can verify what really happened.
- **Where it runs.** It is the same code everywhere: served by Vercel at `/app` for manual exploration, with an in-browser backend, and inside the runner for automated runs, with an isolated backend per run.

### 2.6 Execution architecture

See [ADR-001](ADR-001-execution-architecture.md): browser execution by default (Web Worker + sandboxed iframe), recorded real runs of every reference solution, and a remote Playwright runner on Vercel Sandbox only for exercises that are Playwright tests.

### 2.7 Frontend technology

- **Vite + React + TypeScript** SPA on Vercel. This replaces the 692-line vanilla `app.js`, which can't support the new interactive lessons maintainably.
- **Monaco editor**, the VS Code editor, loaded from a CDN. It gets the real **`@playwright/test` type definitions**, so learners get autocompletion on `page.` and red squiggles for type errors before they press Run.
- **Lessons authored as MDX**: Vietnamese prose with embedded interactive components such as `<CoordinatePlayground/>` and `<GridXRay/>`. Exercises live as files next to their lesson (`starter.ts`, `solution.ts`, `explain.md`, `checks.json`, hidden spec). One content source feeds both the website build and the runner image.
- **Progress** is saved automatically in `localStorage`: code per exercise, lesson step and completion. Export/import is available as a file. There are no accounts and no personal data is collected, which keeps it GDPR-simple. Accounts can come later if wanted.
- **Interactive demos** are custom canvas/SVG components with no heavy chart libraries.

### 2.8 Repository layout (target)

```
/apps/web          Vite React site (Vercel)
/apps/velo-ops     The fictional app (static SPA + backend that runs in browser and Node)
/apps/runner       Execution service (Node, Dockerfile, custom reporter, hidden checks)
/content           Curriculum: parts/modules/lessons (MDX) + exercises
/packages/shared   Types shared by web and runner (exercise schema, run events)
/.github/workflows Deploy runner; CI: type-check, build, run every exercise's solution against the runner
```

The old `platform/` and `learning-docs/` folders are removed once their useful parts have been ported.

### 2.9 Quality gates (definition of done per feature)

- **Every exercise has an automated test.** CI runs its solution and its starter through the *real* runner. The solution must pass. The starter must fail on the intended check, with the intended explanation.
- **Deployed verification.** After every deploy, a smoke script drives the **public website** with Playwright in a clean browser profile: open a lesson, edit code, Run, and see a real result. Screenshots go into the progress report. Nothing is reported as done on dev-server evidence alone.
- **Sanitisation gate.**
  - A pre-commit/CI scan against a private denylist of terms that must never appear in public content.
  - A manual review of every new file for domain or structure mirroring.

### 2.10 Delivery plan (phased, with a check-in after each wave)

| Wave | Scope | Verifiable outcome |
|---|---|---|
| **W1 — Walking skeleton** | Monorepo; Velo Ops v1 (login, canvas grid, details panel, feed); runner service + deploy; new web shell (dashboard, roadmap, lesson workspace, Monaco, results panel); **one complete lesson per tier**: M0, M5 (page sandbox + coordinate playground), M7 (JS sandbox), M11 and M15 (remote runner) | You open the public site, do M15.1, press Run and watch real Chromium open a row on the canvas, with steps, screenshot and video. |
| **W2 — Foundations** | Parts 0–2 complete (M0–M10) with all visual demos | A beginner can go from zero to async/TS on the site |
| **W3 — Playwright and canvas** | Parts 3–4 (M11–M19) | All Playwright and canvas exercises run remotely |
| **W4 — Mastery** | Part 5 (M20–M22), handbook, polish, accessibility, responsive, final end-to-end validation, README rewrite | All acceptance criteria verified on the public deployment |

Estimated content size: about 22 modules × 4 lessons ≈ 85 lessons and about 100 exercises.

