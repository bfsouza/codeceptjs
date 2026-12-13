---
name: codeceptjs-risk
description: Assess OpenSpec requirement risks, select CodeceptJS browser smoke scenarios, review Gherkin priority tags and investigate risk coverage gate failures.
---

# Review risk and smoke coverage

1. Read the affected current specifications, the README risk matrix and the linked Gherkin assertions. Identify the user harm, exposure, recent changes and known incidents. Separate estimates from observed failures.
2. Assign impact and likelihood independently. Record the score inputs and a concrete reason on the requirement. Document a privacy or compliance override explicitly. Never lower severity to silence the gate.
3. Trace each scenario to the requirements it actually verifies. Apply one priority tag for the highest risk. For each critical requirement choose a fast, deterministic browser journey that detects the release blocker. Check positive and negative consent separately. Avoid redundant examples and retries that conceal instability.
4. Run npm run quality and inspect output/quality/coverage.md for gaps and overrides. Run npm run smoke and compare the executed titles to the intended set. Run npm test for regression changes. Report uncovered behaviors separately from missing links and execution failures.

Choose the lowest layer that observes the behavior. Use @unit for demo/workshop.js rules, @integration for local form wiring, @e2e for real browser behavior and @quality for tooling. Keep @smoke on E2E scenarios. Run npm run quality, then npm test. CI runs unit and integration once before the E2E matrix. Keep shared selectors in tests/pages/elements.js.
