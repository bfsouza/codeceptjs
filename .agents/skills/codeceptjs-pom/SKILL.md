---
name: codeceptjs-pom
description: Map HTML elements to CodeceptJS Page Objects. Use when adding screens, fixing selectors, reviewing data-test-id prefixes, or removing repeated CSS selectors from tests.
---

# Map page elements

Inspect the HTML in `demo/` and the objects in `tests/pages/`. The campaign uses `campaign.js`. Booking and review share `group.html` and have separate objects. Preserve HTML `id`, `for`, ARIA attributes, and existing event handlers.

## Naming

Use lowercase, hyphenated `data-test-id` values following the pattern `prefix-scope-action`. Keep established names. Define each demo identifier once in HTML and once in the owning page's map.

| Element | Prefix |
| --- | --- |
| Button | btn- |
| Input | inp- |
| Checkbox | chk- |
| Select | sel- |
| Form | frm- |
| Section | sec- |
| Link | lnk- |
| Text | txt- |
| Alert or status | msg- |
| Summary value | val- |

```js
const { inject } = require('codeceptjs')
const { I } = inject()
const elements = { confirmButton: '[data-test-id="btn-group-confirm"]' }

module.exports = {
  elements,
  confirm() {
    I.click(elements.confirmButton)
  }
}
```

Use semantic camelCase keys. Call page actions or checks from scenarios and steps. Prefer CodeceptJS actor methods when they cover the task. For native Playwright operations, use `page.locator(elements.reserveButton)`. The default attribute for `getByTestId` differs from this project's convention. Preserve accessibility and text assertions required by the feature.

## Validation

Run `npm run selectors:validate` from the project root after installing dependencies. The underlying script is `scripts/check-selectors.cjs` relative to this skill. It compares static demo HTML with literal test selectors. Inspect the rendered DOM for dynamic elements and adjust rules when introducing new component types.

Run the affected scenario or `npm test` for shared elements. Static checks cannot establish visibility or behavior. Report findings in English.

Choose the lowest layer that observes the behavior. Use @unit for demo/workshop.js rules, @integration for local form wiring, @e2e for real browser behavior and @quality for tooling. Keep @smoke on E2E scenarios. Run npm run quality, then npm test. CI runs unit and integration once before the E2E matrix. Keep shared selectors in tests/pages/elements.js.
