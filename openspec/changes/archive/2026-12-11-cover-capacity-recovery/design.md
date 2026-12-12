## Context

The form already accepts a corrected request. A page reload would hide stale validation state.

## Goals / Non-Goals

Cover rejection, correction and confirmation in the same browser context. Inventory persistence is outside this demo.

## Decisions

Reuse the existing group feature Background once. Use the Evening boundary of three seats reduced to two with no promotion to isolate the capacity rule. Keep amounts explicit in the feature so a pricing regression cannot change the expected result.

## Risks / Trade-offs

The test covers one recovery path. The existing outline exercises both session limits. Use the current page objects to avoid duplicating selectors.
