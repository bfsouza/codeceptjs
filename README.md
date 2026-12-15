# CodeceptJS workshop tests

Run `npm ci` with Node 24. Use `npm run smoke` for release checks or `npm test` for unit, integration and E2E suites. With Docker Desktop on Windows, use `npm run docker` for Chromium, Firefox and WebKit.

## Test pyramid

Run npm run quality first. Each Gherkin feature declares its layer. The coverage matrix lists the layer beside each requirement link.

| Command | Scope |
| --- | --- |
| npm run unit | Pure capacity, pricing, promotion and conversion rules |
| npm run integration | Real demo markup and handlers in jsdom, including HTML validation, duplicate submits and dataLayer events |
| npm run e2e | Real browser journeys, layout, accessibility and state recovery |
| npm run smoke | Essential E2E scenarios only |
| npm test | Unit, integration and E2E in sequence on one browser |

Keep native email validation on the HTML input. The demo has no backend. Integration checks do not contact an analytics service. CI executes both fast layers once before launching any browsers. Smoke builds include these layers and select only @smoke E2E scenarios. Stability rounds repeat E2E only. The quality suite verifies tooling separately. After npm run quality and npm test, use npm run report for a single-browser run.

## E2E workers

Jenkins defaults to BROWSER=ALL, SUITE=regression and WORKERS=2. Select 1, 2, 3 or 4 workers **per browser** in Build with Parameters. With ALL, two workers start up to six browser sessions. Jenkins and npm run docker schedule browsers sequentially when Docker reports less than 512 MiB per requested session with multiple workers (3 GiB for six sessions). This is a scheduling heuristic. Select 1 to run the three browsers concurrently with one session each. Nightly stability builds keep shuffled, serial rounds per browser so existing measurements remain comparable.

GitHub Actions uses two workers per browser on push and pull request. Choose another value in Run workflow. Local PowerShell example after npm run quality:

    $env:WORKERS = '2'
    $env:SUITE = 'e2e'
    npm run e2e:parallel

Set SUITE to smoke for the four essential journeys. Use npm run docker for all three engines. npm run e2e and npm run smoke remain serial debugging commands. Each worker receives distinct scenarios via CodeceptJS run-workers --by test. One worker uses the regular runner. The count is capped at the number of selected scenarios.

Use the final Verified line and jenkins.xml for totals. The runner cross-checks the compiled feature selection, result.json and Allure records because the native worker summary can show zero and independent XUnit writers can overwrite one another. Missing, duplicate, skipped or failing evidence fails the command.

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

## Execution reports

Jenkins archives both reports under **Build Artifacts > output > reports** after browser runs, including failed runs. GitHub Actions publishes a **reports-<attempt>** artifact after the browser jobs. Download and extract the archive, then open these files locally.

- **allure/index.html** is a standalone Allure 3 dashboard with steps, browser parameters, requirement tags and available failure attachments. Browser-specific history IDs keep separate engines distinct. Repeated stability rounds share an identity per browser. Use Jenkins JUnit trends for history across builds. No Allure server or Java CLI is required.
- **risk.html** compares requirements across selected browsers and rounds. Expand a row for individual checks. The same data is in **risk.json**. Browser-free quality checks remain in the traceability report.
- **summary.txt** contains the recommendation. A failed or incomplete critical requirement blocks release. Other failures or incomplete results require review. A successful smoke run leaves regression pending. These recommendations concern only the selected scope. CI fails for missing evidence or unsuccessful selected checks.

For an optional Jenkins **Risk Report** link, install HTML Publisher and enable **PUBLISH_HTML** on the build. If the publishHTML step is unavailable, Jenkins logs a warning and keeps the archived reports. Other publishing errors still fail the build. Keep artifact access restricted because screenshots and traces may include form values.

### Local Windows run

Use a fresh output directory for each run to avoid mixing Allure files from previous executions. Move any previous output directory aside first. From Command Prompt, run the following for Docker regression.

```bat
npm run quality
npm run unit
npm run integration
set "SUITE=e2e"
npm run docker
set "BROWSER=ALL"
npm run report
```

For local Chrome smoke checks in a fresh Command Prompt, run the following.

```bat
npm run quality
npm run unit
npm run integration
set "SUITE=smoke"
npm run smoke -- -R xunit -O output=output/jenkins.xml
npm run report
```

Run the report command even after a browser test failure. CI starts with clean output. When rerunning GitHub Actions, rerun all jobs to collect a complete set of artifacts for the same attempt.

## Front-end performance

In Jenkins, select **Build with Parameters > SUITE > performance** for Lighthouse alone. After preparation and npm ci, only Performance Tests runs. This manual selection ignores BROWSER, WORKERS, RUN_STABILITY and PUBLISH_HTML. View JUnit in Test Result and download output/performance from Build Artifacts. Scheduled stability builds remain unchanged.

Use Node 24, npm ci and an installed Chrome browser. Set CHROME_PATH to its executable if discovery fails. Run npm run quality, then npm run performance. The @performance feature for REQ-PERF-001 serves demo/ on a temporary local HTTP port. It measures index.html and group.html under simulated mobile and desktop conditions. Each page/profile pair runs three times in sequence. These are navigation lab tests. They do not measure real-user INP, backend throughput or production latency.

The gate compares the median of each metric against performance/budgets.json. LCP above 2500 ms, CLS above 0.1 or TBT above 200 ms fails the build. Score below 90, FCP above 1800 ms, script transfer above 300000 bytes, more than 50 requests or total transfer above 1500000 bytes trigger warnings. Missing measurements, the wrong page or profile and unsuccessful document or application script loads fail collection. These initial budgets are project policy. Review them against comparable builds before changing them.

GitHub Actions runs the performance job on its own runner after application checks for PRs, main and manual builds. Select performance-<attempt> under Artifacts or read the job summary. Jenkins runs Performance Tests on the Windows agent before E2E, also during nightly builds. A budget failure fails the build while allowing E2E diagnostics to continue. Performance is separate from the functional Allure and risk reports.

Each build keeps output/performance/summary.md, summary.json, JUnit XML and the per-run HTML and JSON reports in <profile>/<page>/. Compare the same page, profile, Chrome version and runner when investigating changes. No public Lighthouse upload is configured.
