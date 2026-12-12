## 1. Acceptance coverage

- [x] 1.1 Add the matching recovery scenario to tests/features/group.feature using the existing steps.
- [x] 1.2 Verify the scenario runs in the full suite on Chromium, Firefox and WebKit.

## 2. Specification checks

- [x] 2.1 Validate the change and the baseline in strict mode and check the selector map.

## Evidence

- `npm run spec:validate` passed both the baseline and change.
- `node .agents/skills/codeceptjs-pom/scripts/check-selectors.cjs` matched 23 elements.
- `npm run docker` passed 12 scenarios per browser including the new recovery case. No skips.
