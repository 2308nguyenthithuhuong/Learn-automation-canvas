# PoC: real Playwright runs in Vercel Sandbox

A proof of concept for [ADR-001](../../docs/redesign/ADR-001-execution-architecture.md). It checks whether a learner's Playwright test can run in an isolated Vercel Sandbox microVM. It measures four things:
- whether the run is secure
- how fast it is
- how much CPU, memory and network it uses
- how it behaves under concurrency and failure

Nothing here is used by the website.

## Credentials (never committed)

The scripts read tokens from a local JSON file, given by `LAC_SETTINGS_FILE`, under `"env"`:

| Key | Scope | Used by |
|---|---|---|
| `VERCEL_TOKEN` | personal team, short expiry | `00-preflight.mjs` only: plan check, project baseline, creating the empty `lac-runner-poc` project, minting the project token |
| `VERCEL_PROJECT_TOKEN` | the `lac-runner-poc` project only (minted by preflight) | every Sandbox/Snapshot call. There is no fallback to the team token. |
| `VERCEL_PROJECT` | must be `lac-runner-poc` | preflight |

All output, `state.json` and `ledger.jsonl` are passed through a filter that removes the tokens. Generated files are gitignored.

## Steps

Each step waits for review before the next one runs.

| Script | What it does | Creates sandboxes? |
|---|---|---|
| `00-preflight.mjs` | Token, plan and project checks; mints a project token and verifies it against the Sandbox/Snapshot APIs; checks the token is restricted | **no** |
| `01-build-snapshot.mjs` | Base snapshot: `@playwright/test` + Chromium headless shell + the PoC app | 1 (internet on, for installing only) |
| `03-security.mjs` | Security gate in a deny-all sandbox: environment variables, DNS, internet, metadata endpoints, loopback | 1 |
| `02-runs.mjs` | Measured learner runs (canvas, WebSocket, failing test, video) | ~17 |
| `04-timeouts.mjs` | Test timeout, a runaway loop, and a sandbox that is never stopped | 3 |
| `05-concurrency.mjs` | 12 runs at once against a cap of 8; `--raw-limit` probes Vercel's own limit | 12 (+11) |
| `06-abort.mjs` | Run cancelled mid-way | 1 |
| `07-persistence.mjs`, `08-meter.mjs`, `report.mjs` | Cleanup check, final metering, report | no |
| `09-projects-untouched.mjs`, `99-cleanup.mjs` | Prove other projects were untouched; stop leftovers, delete the snapshot | no |

```bash
npm install
LAC_SETTINGS_FILE=/path/to/settings.json node 00-preflight.mjs
```
