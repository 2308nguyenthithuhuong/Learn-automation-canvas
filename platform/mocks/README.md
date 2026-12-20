# Mini Ops — the practice application under test

A small order-management SPA with deliberate, switchable traps. Plain browser JavaScript (ES modules), no build, no dependencies. Labels are English, like a real enterprise app.

## Files

| File | Role |
|---|---|
| `index.html` | Shell. The server injects `window.__SCENARIO__` at `<!--SCENARIO-->` |
| `app.js` | Router (`ROUTES`, `ENTRY`), `scenario` (server scenario merged with URL query), `emit(name, data)`, `h()` DOM helper, `shell(active)` app chrome, `navigate(path)`, `BASE` / `appPath()` |
| `screens/*.js` | One file per screen, exporting `render<Name>()` |
| `backend.js` | The backend core: auth tokens, `/api/profile`, `/api/orders`, `/api/broken`, the feed. Pure JS, runs in Node (practice server) **and** in the browser (static demo) |
| `backend/*.js` | Feature backends. Each calls `registerBackend((b) => { b.route(...); b.feedSource(...); })`; the server loads every file in this folder |
| `client.js` | What screens use to reach the backend: `api(path, { method, body, auth })` → `{ status, body }`, `openFeed(query, onMessage)` → `close()`, `session` (token/user/role in sessionStorage) |

## Scenario

`scenario.entry` picks the screen `/` shows (`welcome`, `login`, `dashboard`, `filter`, `grid`, `details`, `slow`, `noisy`, `session`, `feed`, `colours`, …). URL query keys override scenario keys (`/?rows=0&blankMs=2000`). Numbers stay numbers, `true` / `false` are booleans.

## Events (hidden checks)

`emit('rowOpened', { row: 2 })` reports what the user did to the practice server (`POST /__event`). The runner's `event` / `lastEvent` checks read them. Specs cannot read them. The static demo sends nothing.

Server-side state is checkable too: a `state` check reads `backend.state` by dotted path (e.g. `widgets.sales-order-items.filter`). Keep anything a hidden check needs in `backend.state`.

## Backend API (core)

| Route | Notes |
|---|---|
| `POST /api/auth/token` `{ username, password, role? }` | → `{ token, user, role, expiresInMs }`. Accounts: `learner` / `practice@123` (roles Super Role, Read Only Role, Planner Role), `planner` / `practice@123` |
| `POST /api/auth/switch-role` `{ role }` (bearer) | → a NEW token for the role; the old token stops working |
| `GET /api/profile` (bearer) | → `{ user, role, roles }`, 401 without a valid token |
| `GET /api/orders[?stage=…]` (bearer unless `ordersNeedAuth: false`) | → `{ value: [...] }` |
| `GET /api/broken` | always 500 (noise) |

Scenario knobs: `sessionTtlMs` (10 min), `apiDelayMs` (0, added to every API answer), `orders` (12), `feedDelayMs` (200), `feedGapMs` (30), `keepaliveMs` (4000).

## Feed protocol (`ws://<app>/ws/feed`)

SignalR-like JSON messages, each terminated by the ASCII record separator `\x1e`. See the comment at the bottom of `backend.js`. Rows are **projected by `$select`**: an attribute not selected is simply absent. Updates arrive later as more `Rows` messages (`backend.publishRow(feed, row)`).

## Adding a screen

1. Create `screens/<name>.js` exporting `render<Name>()`. Start with `const main = shell('/<name>')`.
2. Register it in `app.js` (`ROUTES` and `ENTRY`).
3. If it needs an API, add `backend/<name>.js` with `registerBackend(...)`.
4. Static demo: everything must also work with the in-page backend (no Node APIs in backend files).

## Screen-specific knobs and routes

| Screen | Knobs | Extra routes |
|---|---|---|
| `feed` | `feedStage`, `brokenCalls`, `widgetCrash`, `feedUpdateMs` | `GET /api/feed/summary` (bearer), `POST /api/feed/loaded` |
| `colours` | `theme` (`classic` / `contrast` / `pastel`) | — |
| `details` | `order`, `alerts`, `panelLoadMs`, `alertsLoadMs`, `fields`, `resolveMs` | — |
| `slow` | `view`, `swallowClicks`, `enableMs`, `callbackMs`, `skeletonMs`, `stageDelayMs`, `stageNever`, `statusChangeMs`, `deliveryMs`, `flickerMs` | — |
| `noisy` | `consoleError`, `pageError`, `shuffle`, `tour`, `reportMs` | `GET` / `POST /api/notes` |
| `session` | `rememberLogin`, `configDelayMs`, `callbackMs`, `sessionTtlMs` | `POST /api/session/callback` |
| `grid` (C2) | `rows`, `skeletonMs`, `blankMs`, `panelDelayMs`, `detach`, `wide`, `popover` | — |

## Ops (the full application, entry `ops`)

`screens/ops/*.js` + `backend/ops.js`: authenticated shell with a role switch, role-scoped dashboards, canvas grid widgets fed by the WebSocket, shared (server-side) widget filters and column layouts, a details panel that never refreshes itself, row actions run as background jobs with toasts, message publishing with delayed enrichment, sales ↔ purchase order linking, alerts, an admin users canvas table and an HTTP-fed master-data table. Knobs: `passMs`, `enrichDelayMs`, `linkDelayMs`, `actionDelayMs`, `formDelayMs`, `panelDelayMs`, `toastMs`, `roleSwitchDelayMs`, `dashboardRace`, `gridRefreshMs`, `blankMs`, `usersPaintMs`, `wideUsers`, `extraUsers`, `publishSilentlyFails`, `opsOrders`, `opsPurchaseOrders`, `widgetFilters`, `widgetColumns`. The framework helpers that drive it live in `practice-kit/kit/utils/` and are exercised end to end by `node scripts/kit-check.ts`.

## Ops cockpit data

Every record is generated in `backend/ops.js` (synthetic by construction, nothing is copied from a real system): sales order items (`SO-…`), purchase order items (`PO-…`) and **Material Inventory at Location** rows (`INV-…`, dashboard `dash-inv`). Besides the attributes the exercises use, each order carries cockpit attributes (order type, sales org., partners, shipping point, incoterms, transport mode, delivery / tracking numbers, net value…) shown in collapsed panel sections and offered by Advanced Filter / Column options. The details panel has Details / Alerts / Comments / Event Log tabs. Labels drawn by CSS (`data-entity`, `data-rows`, `data-count`) keep the DOM text the exercises read unchanged.
