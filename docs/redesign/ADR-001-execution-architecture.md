# ADR-001 — Where learner code runs

Status: **Proposed**, waiting for approval. Date: 2026-12-18.
This replaces the execution section of the redesign plan ([PLAN.md](PLAN.md)).

## 1. The question

The question is which exercises **genuinely** need Playwright driving a real browser. For those exercises, can that happen without new infrastructure?

## 2. The technical fact that decides it

Playwright is two halves:
- a **client**, which is Node.js code (`test`, `page`, `locator`, `expect`);
- a **browser** that the client drives over a debugging protocol. For Chromium that protocol is CDP.

A normal web page **cannot open a debugging connection to the browser it is running in**. There are only two ways to get one:
- start the browser with `--remote-debugging-port`, which is local setup;
- use an extension with the `debugger` permission, which is an install.

This is a browser security rule, not a missing library. Every route to "real Playwright with zero installs" therefore ends at a browser that some server controls.

I checked the alternatives that look like they get around this.

| Idea | Real Playwright? | Why it is rejected as the default |
|---|---|---|
| **playwright-crx** (Playwright compiled into a Chrome extension; uses `chrome.debugger`) | Yes | The learner must **install a Chrome extension**, and it is Chrome-only. That breaks the "no install" rule. |
| **WebContainers** (Node.js running inside the page) | Only the client half | It cannot run a Chromium binary, so it would still need a remote browser. It also needs special COOP/COEP headers, works best on desktop Chromium, and has commercial-use licensing terms. It adds complexity without removing the server. |
| `connectOverCDP` to the learner's own browser | Yes | The learner has to restart their browser with a debugging flag. That is local setup. |
| An in-browser re-implementation of `page` / `locator` / `expect` | **No** | It is a lookalike. Auto-wait, actionability checks, strict mode, retry timing, error messages and the `evaluate` serialisation boundary would all differ. Learners would learn behaviour that real Playwright doesn't have. I won't present it as Playwright. |

**Conclusion:** most of the *learning* can happen in the browser. Running the learner's own Playwright test cannot happen without a browser controlled by a server.

## 3. Which exercises need what

Of the skills in the curriculum, the following can be practised **genuinely in the browser**. This is not a simulation of the skill.

| Skill | Why the browser is genuine here |
|---|---|
| HTML, DOM, CSS selectors, events | `document.querySelector` is the same selector engine the CSS locators use. |
| JavaScript and TypeScript fundamentals (M7–M10) | They are just code. |
| Promises, `async`/`await`, `try`/`catch` | Just code. |
| Canvas drawing, coordinates, `getBoundingClientRect`, devicePixelRatio | These are browser APIs. |
| Canvas-grid geometry: row hit-testing, header offset, scroll offset, virtualisation | This is maths on browser values. |
| Reading application state with JavaScript | This is **exactly the code a learner later puts inside `page.evaluate(() => …)`**. |
| Pixel sampling with `getImageData` | A browser API, and also code that runs inside `evaluate`. |
| Parsing feed frames: text → `JSON.parse` → typed object → `Map` | Just code. |
| Writing your own poll-until-true and retry loops with `async`/`await` | This is the idea behind `expect.poll` and `toPass`, implemented by hand. |
| Turning repeated code into functions | Just code. |

WebSocket needs one caveat. The browser's `WebSocket` client needs a server. In the browser tier, the feed comes from an **in-page simulated server** that is **labelled as a simulation**. Parsing the messages is still real code on real strings.

The following **need real Playwright and a real browser**:
- writing and running a test (`test`, the runner, hooks, `test.step`);
- locators with auto-wait, strict mode and actionability;
- web-first `expect` and its real failure messages;
- `page.mouse` and `page.keyboard` going through the real input pipeline;
- the `page.evaluate` boundary (arguments and return values must be serialisable);
- `page.on('websocket')` and frames;
- `waitForResponse` and `page.route`;
- screenshots and traces;
- `test.extend` fixtures;
- the end-to-end capstone.

Across about 100 planned exercises, roughly **60% are browser-genuine** and **40% need real Playwright**. Each canvas module is split into a **browser lab** (understand and compute it in JavaScript) followed by a **Playwright lab** (do it from a test).

## 4. The three approaches compared

### A — Pure browser execution (the W3Schools Tryit model)

- **How it works**
  - DOM exercises run in an `<iframe sandbox="allow-scripts">` with no `allow-same-origin`. That gives it an opaque origin, so it cannot read the site's storage or cookies.
  - Non-DOM code runs in a **Web Worker**, which can be killed with `terminate()` on an infinite loop.
  - DOM code gets loop guards injected, the way CodePen does it, so it cannot freeze the tab.
  - TypeScript is transpiled in the browser. Type errors come from the editor's TypeScript service.
  - Results come back over `postMessage`.
- **Genuinely supports:** M0–M10 and the JS parts of M15–M19.
- **Limitations:** no Playwright at all; no real network or WebSocket server.
- **Security**
  - The learner's code runs in their own browser, against their own data, behind the sandbox.
  - The site needs a CSP.
  - The worst case is the learner's own tab hanging, which the loop guards and worker timeouts handle.
- **Cost:** **$0**. Static hosting on the existing Vercel project.

### B — A plus interactive canvas simulations

- **Adds**
  - The **Velo Ops** fictional app, with its backend running entirely in the page, including the simulated feed.
  - Interactive components: coordinate playground, grid X-ray, scroll/virtualisation view, frame → object → `Map` stepper, and an async timeline.
  - Learners write real JavaScript against the live app: find row 7's centre, read the model, parse the feed, wait for an update.
- **Also adds "recorded real runs".** At build time, CI runs every **reference solution** with real Playwright and Chromium and publishes the step log, screenshot, video and trace. The lesson labels it: "Bản ghi Playwright thật chạy lời giải mẫu".
  - This is honest: it is a recording of the sample solution, never presented as the learner's run.
  - It costs nothing at runtime.
- **Genuinely supports:** everything in A, plus every canvas *concept*, plus watching real Playwright behaviour.
- **Limitations**
  - The learner still cannot run **their own** Playwright test.
  - The Playwright half of the curriculum becomes "read, write and compare", not "write and run". That falls short of your acceptance criterion: "write automation code, click Run and see my code execute".
- **Security:** same as A.
- **Cost:** **$0**. CI recordings use free GitHub Actions minutes on a public repo.

### C — B plus an on-demand remote Playwright runner, used only for Playwright exercises

- **Adds:** the Run button on the roughly 40% of exercises that are Playwright tests sends the spec to a runner. The runner runs `@playwright/test` with Chromium against an isolated copy of Velo Ops and streams back steps, errors, screenshot and video.
- **Where it runs, re-evaluated.** The goal is to avoid a new provider.

| Option | Verdict |
|---|---|
| **Vercel Sandbox on the existing Vercel account** | **Chosen.** Built specifically to "run untrusted … code in isolated Linux microVMs" (Firecracker). Each sandbox has its own filesystem and network, network egress controls, and starts from a snapshot that already has Playwright and Chromium. Auth from our Vercel Function is automatic (OIDC), so there are no secrets to manage. **No new account.** |
| Vercel Function running Chromium itself (`@sparticuz/chromium`) | **Rejected for learner code.** The learner's code would run inside our function process, next to its environment and token. Fluid compute also shares instances between concurrent requests, so one learner's code could interfere with another's run. That is fine for screenshots of known pages, not for untrusted code. |
| Cloud Run / Fly.io / Render | Kept only as a **fallback** if the spike (section 6) fails. Each needs a new account. |

- **Vercel Sandbox on Hobby (free)**, from vercel.com/docs/sandbox/pricing, checked 2026-12-18:

| Quota | Hobby amount |
|---|---|
| Active CPU | 5 h / month |
| Provisioned memory | 420 GB-h / month |
| Sandbox creations | 5,000 / month |
| Concurrent sandboxes | 10 |
| Maximum session | 45 min |

  - When the quota runs out, **"sandbox creation is paused … You will not be charged."** There is no bill, ever, on Hobby.
- **Capacity estimate.** These numbers are assumptions; the spike measures them. Section 9 has the full breakdown.
  - A run is 1 vCPU / 2 GB for under 1 minute, using an estimated 5–10 s of active CPU.
  - The binding limit is CPU or the 5,000 creations, whichever comes first. That gives about **1,800–3,600 Playwright runs per month free**.
  - A learner doing all ~40 Playwright exercises at about 3 runs each uses about 120 runs. That covers roughly **15–30 complete learners per month at $0**.
  - Beyond that, Pro costs about **$0.001 per run**, mostly memory, because memory is billed in 1-minute minimums. *(This corrects the earlier figure of $0.0004.)*
- **Security**
  - **The isolation boundary.** A Firecracker microVM per run.
  - **Network.** Egress is denied, and Velo Ops is served inside the sandbox on localhost.
  - **Secrets.** No credentials inside the sandbox.
  - **Entry checks.** The Function accepts only known exercise ids and specs of 50 KB or less.
  - **Limits.** A per-IP rate limit and a 45-second run timeout. The sandbox is stopped after every run.
  - **Worst-case abuse.** It uses up the free quota and pauses Playwright runs until the next cycle. It costs **$0** and gives no access to anything.
- **When the runner is unavailable** (quota used up, or an outage):
  - The UI says so plainly.
  - It still offers the exercise's browser lab and the recorded real run of the solution.
  - It **never** shows a fake pass.

| | A | B | C (proposed) |
|---|---|---|---|
| HTML/CSS/JS/TS exercises | ✅ real | ✅ real | ✅ real (browser) |
| Canvas concepts, coordinates, grid simulation | ⚠️ basic | ✅ real | ✅ real (browser) |
| JSON, feed parsing, `Map`, own wait loops | ✅ real | ✅ real | ✅ real (browser) |
| WebSocket concepts | ⚠️ simulated server | ⚠️ simulated server (labelled) | Simulated in the browser, **real** in Playwright labs |
| See real Playwright behaviour | ❌ | ✅ recordings of the sample solution | ✅ recordings **and** your own runs |
| Run **your own** Playwright test | ❌ | ❌ | ✅ |
| New accounts or providers | none | none | **none** (existing Vercel) |
| Recurring cost | $0 | $0 | $0 on Hobby (capped by quota); about $0.0004/run on Pro |
| Meets "click Run and see my code execute" for Playwright | ❌ | ❌ | ✅ |

## 5. Decision

**Adopt C, built on B, with the remote part kept as small as possible.**

1. **The browser is the default execution engine.** It covers M0–M10 entirely and the browser lab of every canvas module, using the iframe sandbox, a Web Worker and the in-page Velo Ops app. Infrastructure: none.
2. **Recorded real runs** of every reference solution are produced in CI. They are free, and they give learners real Playwright behaviour to study.
3. **A remote runner is used only where the exercise *is* a Playwright test.** It runs on Vercel Sandbox under the existing Vercel project, with a thin Vercel Function in front. There are no new providers and no recurring cost on Hobby.
4. **Cloud Run, Fly.io and Render are not used** unless the spike fails.

## 6. Run lifecycle (reference for sections 7–11)

```
Browser ──POST /api/run {exerciseId, code}──▶ Vercel Function "run" (holds the OIDC credential; never executes learner code)
   1. validate: known exerciseId, code ≤ 50 KB, a single file, static guard rails
   2. capacity: Sandbox.list(tag app=lac, running) < 8 → else answer BUSY
   3. Sandbox.create({ source: snapshot, persistent: false, networkPolicy: 'deny-all',
                       resources: { vcpus: 1 }, timeout: 90 s, tags: { app: 'lac' } })   ← no env passed
   4. writeFiles(spec) → runCommand(start Velo Ops on 127.0.0.1) → runCommand(playwright test …)
   5. stream step events back to the browser (NDJSON) as they happen
   6. readFile(result.json, events.json, screenshot, video) → hidden checks are evaluated IN THE FUNCTION
   7. finally: sandbox.stop()   (non-persistent ⇒ its filesystem is discarded; nothing is kept)
```

## 7. Security: isolation, credentials and other users' data

| Threat | Control | Verified how |
|---|---|---|
| Learner code reaches the host or another sandbox | A **dedicated Firecracker microVM per run**, with its own kernel, filesystem and network namespace. Vercel: "they can't access other sandboxes or the host". The microVM is created for **one run** and stopped right after. It is never reused across runs or across users. | Vercel's security model (docs, fetched 2026-12-18) |
| Learner code reads environment variables or credentials | **Nothing secret ever enters the sandbox.** The Vercel credential (OIDC token) lives only in the orchestrating Function, which talks to the Sandbox API from outside. We pass **no `env`** to `Sandbox.create` or `runCommand`. Vercel's credential brokering is opt-in, and we don't use it. The snapshot contains only public npm packages, the Velo Ops build and the runner script. | **PoC:** dump `env` inside a sandbox and assert there is no `VERCEL_*`, token or key. Try the cloud metadata address `169.254.169.254` and assert it is unreachable. |
| Learner code exfiltrates data or attacks the internet | `networkPolicy: 'deny-all'` is set **at creation**, so the sandbox never runs without it. Vercel: it "Denies all outbound network access, including DNS". Velo Ops runs inside the same microVM on loopback. | **PoC:** `curl https://example.com` and a DNS lookup both fail. Confirm loopback still works under deny-all. If it doesn't, fall back to a user-defined policy that allows only `127.0.0.1/32`. |
| Learner code attacks our Function | The Function treats the code as an **opaque string** that it writes to a file. It never `eval`s or imports it. Input is validated: an exercise-id whitelist, ≤ 50 KB, one file. | Unit tests on the Function |
| Malicious test output attacks the website (for example XSS through a test title or error message) | All sandbox output is **untrusted data**. It is size-capped (2 MB), rendered as escaped text only, never as HTML, and images are shown as `<img>` from blobs. | UI tests with hostile titles such as `<img onerror>` |
| One user sees another user's code or results | **The server stores no user data at all.** Progress and code live in each learner's own browser (`localStorage`). A run's result goes back only on the HTTP connection that started it. Sandboxes expose **no public ports**, and their names are random. | Design review, plus checking that no storage service is used |
| Resource abuse, such as crypto-mining or endless loops | 1 vCPU / 2 GB per run. A Playwright test timeout of 30 s, a hard sandbox timeout of 90 s and a Function timeout of 120 s. A per-IP rate limit. The Hobby quota is a hard **$0 ceiling**: Vercel pauses instead of billing. | **PoC:** an infinite-loop spec is killed at its time limit |
| Learner code is run by the website itself (browser tier) | The browser tier runs only in the learner's own browser: an `<iframe sandbox="allow-scripts">` with an opaque origin and no `allow-same-origin`, so it cannot read the site's storage. A Web Worker handles non-DOM code. A CSP is applied. | UI test: iframe code cannot read the parent's `localStorage` |

**Accepted residual risks**
- **Hardware side channels** between tenants. Vercel documents these as "low-bandwidth" covert channels between *cooperating* workloads, with no direct data access. Nothing secret is in our sandboxes, so there is nothing to leak.
- **Hidden-check content.** The hidden-check *specs* are inside the snapshot, so a determined learner could read them from their own test. That lets them cheat their own progress and nothing else. The *verdict* is computed in the Function from the app's event log.

## 8. Concurrency

The Vercel Hobby limits, from the Sandbox pricing page:

| Limit | Value |
|---|---|
| Concurrent sandboxes | **10** |
| vCPU allocation rate | starts at 20 vCPU/min, ramps to 40/min |
| Control-plane calls | 1,000/min |

With 1-vCPU sandboxes, that means at most 20–40 new runs per minute.

- **Our own cap is 8 concurrent runs.** That leaves 2 slots of headroom, for example for the spike or debugging. The Function checks `Sandbox.list` (running, tagged `app=lac`) before creating a sandbox. This needs no database.
- **Throughput.** A sandbox is occupied for about 20–30 s per run, so 8 slots give roughly **16–24 runs per minute**. A class of 30 people pressing Run at the same moment would see about 8 start immediately and the rest wait up to about a minute.
- **When it is full:**
  - The Function answers `BUSY` with a `retryAfter`.
  - The browser retries automatically with backoff for up to 2 minutes, showing "Máy chạy đang bận, đang xếp hàng… (thử lại sau 8 giây)" and a Cancel button.
  - A 429 from Vercel's vCPU rate limit is handled the same way.
- **Control-plane calls** are about 8 per run, so the 1,000/min limit allows more than 100 runs/min. The 10-sandbox limit binds first.
- **Known gap.** The capacity check and create are not atomic, so two requests can race past 8. The hard limit of 10 is enforced by Vercel, and the loser gets a create error, which is treated as `BUSY`.

## 9. Cost and quota: every meter, not only CPU

On **Hobby nothing is ever billed.** Vercel: "You will not be charged for any additional usage. Once you exceed the quotas, sandbox creation is paused until 30 days have passed since you first used the feature."

| Meter (Hobby, per month) | Included | Use per run (est.) | Runs it allows | Notes |
|---|---|---|---|---|
| Sandbox Active CPU | 5 h | 5–10 CPU-s | **1,800–3,600** | Probably the binding limit; the PoC measures it |
| Sandbox Provisioned Memory | 420 GB-h | 2 GB × 1 min minimum = 0.033 GB-h | 12,600 | Billed in 1-minute minimum increments |
| Sandbox Creations | 5,000 | 1 | **5,000** | A hard cap, even if CPU is lower |
| Sandbox Data Transfer | 20 GB | ≤ 1 MB (results + short video) | ~20,000 | Exposed ports count, but we expose none. Whether SDK log/file reads count is unknown; the PoC measures it. |
| Snapshot Storage | **15 GB (lifetime)** | 0 per run (non-persistent) | — | ⚠️ See the snapshot note below |
| Concurrent sandboxes / max session | 10 / 45 min | — | — | Section 8 |
| Function Active CPU | 4 h | ~0.2 s (mostly waiting on I/O) | ~70,000 | |
| Function Provisioned Memory | 360 GB-h | ≤ 2 GB × 30 s = 0.017 GB-h | ~21,000 | Fluid compute shares instances, so the real figure is lower |
| Function invocations | 1,000,000 | 1–2 | — | |
| CDN transfer / requests | 100 GB / 1 M | static site | — | Unchanged from today |

**Net:** about **1,800–3,600 free real Playwright runs per month**, whichever of CPU or creations runs out first. The PoC replaces these estimates with measurements.

**Cost traps found in the docs, and how the design avoids them**
1. **Persistence is on by default.** Every `Sandbox.create()` auto-snapshots on stop, and that consumes snapshot storage. We always pass **`persistent: false`**. *PoC:* after 20 runs, confirm the snapshot list holds only the base snapshot.
2. **Snapshot storage on Hobby is "15 GB (lifetime)".** It is unclear whether that is a cap on storage held at one time or a cumulative allowance. We keep **one** base snapshot (Playwright + Chromium, about 1–1.5 GB) with no expiry. It is rebuilt only when the Playwright version changes, and the old one is deleted right away. *PoC:* check how the dashboard counts it.
3. **The base snapshot expires 30 days after its last use** by default. We set the expiry to none, and the status endpoint detects a missing snapshot. If the snapshot ever disappears, runs fail with a clear `RUNNER_DOWN` message, never a fake pass.
4. **Quotas are per Vercel account, not per project.** Your other Hobby projects share the same function quota. Exhausting it could affect them for up to 30 days. *Mitigation:* the per-IP rate limit, plus the Function refusing new runs when a soft daily budget is reached. The budget is tracked with a counter that is approximate, because there's no database. *To verify:* whether Hobby WAF custom rules (3 allowed) can do per-IP rate limiting.
5. **Commercial use.** It is not verified here, but Vercel's Hobby plan is generally meant for personal, non-commercial projects. A free learning site fits. If it is ever monetised, move to Pro.

**If more capacity is ever wanted.** Pro is $20/month with a $20 usage credit and Spend Management. At about $0.001 per run, the credit alone covers about 20,000 runs. This is optional and not needed now.

## 10. Failure handling

Every Playwright exercise shows a small runner status pill, read from `GET /api/runner/status`: 🟢 Sẵn sàng / 🟡 Đang bận / ⚪ Tạm dừng / 🔴 Gặp sự cố.

A failure in **the learner's code** is a real result and is reported as one. A failure in **the infrastructure** is never shown as a test result.

| Situation | Code | What the learner sees | What the system does |
|---|---|---|---|
| Learner's test fails | `TEST_FAILED` | Playwright's real error, the failing step, expected vs received, a Vietnamese explanation and a screenshot | Normal result |
| Learner's test exceeds its 30 s timeout | `TEST_TIMEOUT` | Playwright's **real** timeout error, plus "Test của bạn chờ quá lâu ở bước …" with hints | Normal result. This is a learning outcome, not an outage. |
| TypeScript error | `COMPILE_ERROR` | Errors at the line, caught **in the browser before sending**. The type-check is real, using the real `@playwright/test` types. | No sandbox is used, so quota is saved |
| Guard rail blocks the code (for example `child_process`) | `BLOCKED_CODE` | "Bài này chỉ cần `@playwright/test` — dòng 3 dùng `child_process`" | No sandbox is used |
| All slots busy, or a Vercel 429 | `RUNNER_BUSY` | "Đang xếp hàng…" with a countdown and Cancel | Automatic retry with backoff for up to 2 min, then hand back with a "Thử lại" button |
| Quota exhausted (creation returns 402 or "paused") | `RUNNER_QUOTA` | "Máy chạy Playwright tạm dừng đến khi hạn mức tháng được làm mới. Bạn vẫn hoàn thành được bài theo cách ngoại tuyến." → the section 11 path | The status is cached for 10 min in the Function and the browser, so there is no retry storm |
| Snapshot missing, Vercel outage, unexpected error | `RUNNER_DOWN` | "Máy chạy đang gặp sự cố, không phải lỗi trong code của bạn." with a Retry button → the section 11 path | Logged in Vercel runtime logs |
| The run exceeds the infrastructure limit (90 s) | `RUN_TIMEOUT_INFRA` | "Lượt chạy không hoàn tất (quá 90 giây) — kết quả chưa xác định." The steps already received stay visible, marked incomplete. | The sandbox is killed by its own timeout |
| Learner cancels, closes the tab or navigates away | `RUN_ABORTED` | (On return) "Lượt chạy trước đã bị huỷ" | The Function sees the request's abort signal and calls `sandbox.stop()` at once, which saves quota. If the Function itself dies, the sandbox's own 90 s timeout still cleans up. |
| Connection lost mid-stream | `RUN_INTERRUPTED` | "Mất kết nối khi đang chạy — kết quả chưa xác định. Chạy lại?" | Nothing is marked as passed |

**Invariants**
- An exercise is marked **passed only** when a complete `result` event from a finished run says so. There is never a cached or canned pass.
- Partial runs are always labelled as incomplete.
- Every message says whose problem it is (your code / the runner) and what to do next.

## 11. Completing the whole roadmap without the remote runner

**Requirement.** The learner can finish everything, and nothing simulated is ever presented as a real Playwright run.

1. **About 60% of exercises never need the runner.** These are M0–M10 and the browser lab of every canvas module. They run for real in the learner's browser, unaffected.
2. **Playwright exercises have two ways to be completed. They are labelled differently and never confused.**

| | ✅ **Đã chạy thật** (passed with a real run) | ◐ **Hoàn thành ngoại tuyến — chưa chạy thật** (completed offline, not run for real) |
|---|---|---|
| When | The runner is available | Only when the runner is `RUNNER_QUOTA` or `RUNNER_DOWN` |
| Requirements | A real Playwright run passes | **All three** of the activities below |
| Badge | Solid ✅ | Hollow ◐, with the label "chưa chạy thật" |

The three offline activities are all genuine; none is a simulated result.
- **(a) A real type-check** of the learner's spec in the browser, with the real TypeScript compiler and the real `@playwright/test` types. Static rules are also checked, for example "uses `page.mouse.dblclick`". It is labelled "Kiểm tra tĩnh — code chưa được chạy".
- **(b) Pass the paired browser lab** for the same concept, executed for real. For example: compute the coordinates that open row 7 in the live in-page Velo Ops.
- **(c) Study the recorded real run** of the *reference solution*: its steps, screenshot, video and trace, produced by real Playwright in CI. Answer 1–2 prediction questions about it, such as "which step would fail if the row height were 32?". The recording is always labelled "Bản ghi lời giải mẫu — không phải code của bạn".

3. **Nothing blocks progress.** Lessons are never locked, so the roadmap can be completed. The dashboard shows offline completions separately: "12 bài hoàn thành ngoại tuyến đang chờ chạy thật".
4. **Automatic upgrade.** When the runner is back, one button re-runs all saved specs for real, at a polite pace that respects the concurrency limit. Each ◐ that passes becomes ✅. One that fails stays ◐ and shows the real failure.
5. **What is never done:** no lookalike `page`/`expect`, no replaying a recorded run as if it were the learner's, and no "passed" without a real run.

## 12. Feasibility spike, before any build work depends on it

**Goal.** Prove on the real Vercel project that a learner spec runs in Vercel Sandbox with real Chromium.

**Steps**
1. Build a snapshot that contains `@playwright/test` and Chromium (`npx playwright install --with-deps chromium`).
2. Create a sandbox from the snapshot, write a canvas spec, run it, and stream the output.
3. Measure the time and CPU, and confirm that the deny-egress network policy actually blocks the internet.

**Go/no-go criteria**
- The spec passes in real Chromium.
- The median time from Run to result is **15 s or less** from a warm snapshot.
- Active CPU per run is **10 s or less**, which gives at least 1,800 runs per month on Hobby.
- Egress is blocked.

**Security and quota checks added after review (sections 7–10).** Each one is recorded with evidence in the PoC report.
1. `env` inside the sandbox contains no `VERCEL_*`, token or key.
2. `169.254.169.254` (cloud metadata), `https://example.com` and DNS are all unreachable under `deny-all`.
3. Loopback (`127.0.0.1`) still works under `deny-all`. If it doesn't, switch to an allow-only-`127.0.0.1/32` policy and re-test.
4. An infinite-loop spec is killed at its limit, and the sandbox is gone afterwards.
5. With `persistent: false`, 20 runs leave **no** new snapshots. Record how the dashboard counts snapshot storage.
6. Start 12 runs at once: 8 run, and the rest get `BUSY` and then succeed on retry. There are no orphaned sandboxes afterwards.
7. Abort a run mid-way: the sandbox stops within a few seconds.
8. Usage dashboard after N runs: the measured CPU, memory and data transfer per run, which replace the estimates in section 9.

**PoC footprint on your account.** One base snapshot (about 1–1.5 GB of the 15 GB Hobby allowance) and around 50 short sandbox runs (about 1–2% of a month's free quota). Nothing is deployed to the live site. The PoC runs from scripts in this session, and I delete the snapshot afterwards if you decide not to proceed.

**What I need from you.** One thing, on your **existing** Vercel account: either a Vercel access token (Account Settings → Tokens, scoped to the project's team), or for you to run `npx vercel login` once in this session. Nothing else: no new accounts.
