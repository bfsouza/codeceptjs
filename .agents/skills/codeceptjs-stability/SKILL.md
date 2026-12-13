---
name: codeceptjs-stability
description: Diagnose flaky CodeceptJS tests, timeouts, and intermittent Playwright failures. Use to compare repeated runs, inspect traces, and address synchronization issues or shared state.
---

# Investigate an intermittent failure

Start with the first error. Identify the revision, browser, scenario, input, and environment. Read `tests/stability.js`, `tests/progress.js`, and the helper configuration. Preserve existing artifacts before rerunning tests that write to the same directory.

## Reproduce and measure

- Run `npm run e2e -- --grep "part of the title"` for one case or `npm run stability -- 3` for three full rounds. Shuffle varies the test file order.
- Inspect `browser`, `failed`, `mixed`, and `scenarios[].states` in `output/stability-*/summary.json`. For Docker, look under the browser directory. Compare identical revisions and inputs. Mixed passed and failed states suggest possible flakiness. Reproduce consistent failures and check collection for missing or skipped results.
- Compare each round with `result.json`, `results.xml`, screenshots, and traces. For a local PowerShell investigation, set `$env:TRACE = '1'` in the diagnostic session. Open the actual ZIP with `npx playwright show-trace path-to-zip`. Treat personal data and tokens as sensitive.

## Address the cause

With `restart: 'context'`, tests receive fresh contexts while the browser can be reused. Investigate files, external data, and mutable state that survive a scenario. Identify the state that signals completion. Click actionability checks do not wait for an API result. The installed helper's `I.see` checks text once. For asynchronous messages, use `I.waitForText` with the mapped element. See `tests/pages/review.js` for exact values that must match together.

Avoid fixed sleeps and retries that hide failures. Repeat the same experiment after the fix. Report failures by round and scenario, sample size, and remaining uncertainty in English. A clean sample cannot guarantee future stability.

Choose the lowest layer that observes the behavior. Use @unit for demo/workshop.js rules, @integration for local form wiring, @e2e for real browser behavior and @quality for tooling. Keep @smoke on E2E scenarios. Run npm run quality, then npm test. CI runs unit and integration once before the E2E matrix. Keep shared selectors in tests/pages/elements.js.
