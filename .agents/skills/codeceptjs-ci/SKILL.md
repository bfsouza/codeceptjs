---
name: codeceptjs-ci
description: Integrate and troubleshoot CodeceptJS on Windows Jenkins, Docker Compose, and GitHub Actions. Use for suite selection, parallel execution, scheduled builds, and JUnit reporting.
---

# Verify the CI workflow

Read the relevant sections of `jenkins/Jenkinsfile`, `docker/compose.yaml`, `docker/stability.yaml`, `docker/Dockerfile`, `package.json`, and the workflow in `.github/workflows/`. The Pipeline job reads `jenkins/Jenkinsfile` from main. Confirm the checked-out revision in the log.

## Execution modes

- Use `npm` and `npx` locally. If PowerShell blocks the npm shim, use the configured project terminal or CMD. Jenkins uses `bat`. The service account may have a different PATH and Docker permissions.
- For normal runs, check SUITE and BROWSER, including first-build defaults. With ALL, build the image once and use a separate Compose project for each browser. Run `npm run docker` for the local Windows matrix. Verify Jenkins separately.
- For stability runs, check the schedule, RUN_STABILITY, STABILITY_RUNS, and Compose override. The nightly job runs ten rounds on three browsers. Jenkins must load an updated Jenkinsfile before new triggers take effect.
- Compare the Playwright lockfile version with the Docker image. When adding files outside demo and tests, check the build context and COPY instructions. Inspect the combined configuration with `docker compose -f docker/compose.yaml -f docker/stability.yaml config`.

## Results

Check the earliest failed command before changing JUnit configuration. Look for `output/jenkins.xml` on single runs, `output/<browser>/jenkins.xml` on parallel runs, and `output/<browser>/stability-*/<round>/results.xml` on stability builds. Preserve logs and reports before Compose teardown. Check failures, skips, and counts for each suite and browser. Make missing reports visible.

Distinguish test failures from infrastructure and publishing errors. Report commands and outstanding checks in English. Keep publishing, build triggers, and service changes within the scope of the request.

Choose the lowest layer that observes the behavior. Use @unit for demo/workshop.js rules, @integration for local form wiring, @e2e for real browser behavior and @quality for tooling. Keep @smoke on E2E scenarios. Run npm run quality, then npm test. CI runs unit and integration once before the E2E matrix. Keep shared selectors in tests/pages/elements.js.

Verify parallel runs with WORKERS=2 and SUITE=e2e or smoke using npm run e2e:parallel. Check the final Verified line, JUnit and Allure counts against the selected Gherkin scenarios for each browser. Keep stability runs serial within each browser. Avoid concurrent writes to one JUnit file.

Run npm run performance on an idle host with Chrome. Verify four page/profile combinations, three Lighthouse samples per combination and the median thresholds in performance/budgets.json. Review output/performance/summary.md separately from functional reports. Preserve an error for missing evidence and keep lab metrics distinct from field data.
