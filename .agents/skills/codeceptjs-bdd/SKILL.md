---
name: codeceptjs-bdd
description: Create or review CodeceptJS business tests using Gherkin, step definitions, and Page Objects. Use for workshop rules, boundaries, conversions, consent, and campaign attribution.
---

# Turn a requirement into a scenario

Work from the repository root. Check `codecept.conf.js`, npm scripts, the relevant OpenSpec requirements, and the flow in `demo/`. Write scenarios and explanations in English. State assumptions when a rule is unclear. Derive expected values from the business rule independently of the application calculation.

## Choose the test layer

Write every scenario in Gherkin. For browser-free checks of the traceability matrix, use `tests/features/quality/traceability.feature`, register steps in `codecept.quality.conf.js`, and run `npm run quality:test`. Keep JavaScript test logic in step definitions and helpers.

- For bookings, read `tests/features/e2e/group.feature` and `tests/steps/e2e/group.js`. Reuse existing phrases and parameters. Use a Scenario Outline for multiple inputs to the same rule. Include the distinguishing parameter in the title because stability reports group by feature and title.
- For campaign checks, follow `tests/features/e2e/campaign.feature` and `tests/steps/e2e/campaign.js`. Inject `campaignPage` into the steps. Write all browser scenarios in Gherkin, including accessibility and responsive layout checks.
- Register new pages in `include` and step files in `gherkin.steps`. Keep selectors in the shared map in `tests/pages/elements.js`. Steps translate business language into page methods.
- Give each scenario its own setup and a valid requirement tag. Use `@smoke` for essential flows whose failure blocks a release.

## Capacity recovery example

The existing Background opens the booking page. Reuse the current recovery scenario when extending this flow.

```gherkin
@REQ-BOOK-004 @medium
Scenario: Reduce an over-capacity request before review
  When I choose 3 seats for "Evening"
  And I request a review
  Then the booking is blocked with "Only 2 seats available."
  When I choose 2 seats for "Evening"
  And I request a review
  Then the review shows "Evening" for 2 seats with subtotal "$80.00", discount "$0.00" and total "$80.00"
  When I confirm the booking
  Then my confirmation shows "Evening" for 2 seats at "$80.00"
```

For analytics, verify the complete event, count, attribution, and absence of email. The demo publishes synchronously to `window.dataLayer`. If publishing becomes asynchronous, wait for a completion signal before checking for missing or duplicate events. Limit claims to what the test observes.

Run `npm run quality` for browser-free checks and `npm run e2e` for browser scenarios. Check `npm run smoke` after tag changes. Verify that the new title runs and that no steps are undefined or scenarios skipped.

Use the README risk matrix and codeceptjs-risk skill for requirement changes. Give each scenario exactly one priority tag matching the highest linked risk. Every critical requirement needs an executable browser scenario tagged @smoke.

Choose the lowest layer that observes the behavior. Use @unit for demo/workshop.js rules, @integration for local form wiring, @e2e for real browser behavior and @quality for tooling. Keep @smoke on E2E scenarios. Run npm run quality, then npm test. CI runs unit and integration once before the E2E matrix. Keep shared selectors in tests/pages/elements.js.
