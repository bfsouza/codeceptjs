# CodeceptJS workshop tests

Run `npm ci` with Node 24. Use `npm run smoke` for release checks or `npm test` for the full browser suite. With Docker Desktop on Windows, use `npm run docker` for Chromium, Firefox and WebKit.

## Risk matrix and smoke selection

Rate user or business impact from 1 (cosmetic) to 5 (severe harm) and likelihood from 1 (rare) to 5 (frequent). Multiply the two values. Initial ratings are estimates for the demo. Review them with product and engineering after incidents or changes to exposure.

| Impact / likelihood | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| 1 | low | low | low | low | medium |
| 2 | low | low | medium | medium | high |
| 3 | low | medium | medium | high | high |
| 4 | low | medium | high | critical | critical |
| 5 | medium | high | high | critical | critical |

Under each current OpenSpec requirement add a single line like the following. Use low (1-4), medium (5-9), high (10-15) or critical (16-25). For an exceptional privacy or compliance risk, declare critical and explain the override on the next line.

    Risk: critical | impact=5 | likelihood=2 | Consent controls analytics disclosure.
    Critical override: Privacy requires explicit consent even for rare failures.

Tag each scenario with the highest linked risk (@critical, @high, @medium or @low). Select @smoke separately for fast, stable browser checks whose failure would stop a release. For example, confirmation at capacity checks three requirements in one flow. Recalculating after an edit also has critical priority and runs in regression. Consent needs both opt-in and opt-out checks.

Run `npm run quality` before browser tests. Missing metadata, inconsistent priorities and critical requirements without a browser smoke link fail the gate. Jenkins shows smoke links by risk in the build description. GitHub Actions publishes the table in the job summary. Both archive output/quality/coverage.md and coverage.json. Counts represent linked requirements, including quality requirements in the denominator. Check JUnit separately for execution outcomes.
