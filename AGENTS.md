# OpenSpec and CodeceptJS

For OpenSpec workflows, run commands at the repository root with `npm --silent run spec -- <arguments>` in place of `openspec <arguments>`. This uses the pinned CLI without a global install. On Windows use CMD if PowerShell blocks npm.

Read the relevant current requirements in `openspec/specs/` and any applicable change under `openspec/changes/`. A proposal describes intended behavior. Define every test in Gherkin. Use matching tests/features/<layer> and tests/steps/<layer> folders. Tag each feature with @unit, @integration, @e2e, @performance or @quality. Use unit checks for pure rules, integration checks for DOM wiring, E2E for browser behavior performance for Lighthouse lab budgets and quality checks for test tooling. Register step files in the corresponding CodeceptJS configuration. Keep selector details in the Page Objects.

Run `npm run spec:validate` for specification structure and execute the affected tests separately. Record both results in the change tasks before archiving. Write agent instructions, explanations, and project scenarios in English.

## Quality gates

Use Node 24 and `npm ci`. Run `npm run quality` before browser tests. Give each current OpenSpec requirement a unique, stable ID such as `### Requirement: REQ-BOOK-005 Booking policy`. Put matching `@REQ-BOOK-005` tags above Gherkin scenarios. Preserve IDs when renaming a requirement. Every scenario needs a valid association. The report counts expanded examples and excludes archived changes. Use literal top-level Given, When and Then declarations for static validation.

Inspect `output/quality/coverage.md` and `coverage.json` for traceability. Each Jenkins build preserves its summary and artifacts. GitHub Actions stores a per-run snapshot. Compare equivalent revisions and suites. Mapping does not prove assertion quality or test success.

Use the README risk matrix and codeceptjs-risk skill for requirement changes. Give each scenario exactly one priority tag matching the highest linked risk. Every critical requirement needs an executable browser scenario tagged @smoke.
