## Why

The suite checks rejection above capacity and success at capacity separately. A validation error could leave the form unusable even when both tests pass.

## What Changes

- Specify recovery from a capacity error in the same booking session.
- Add an executable Gherkin example using the existing demo. No change to prices or capacity.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `group-booking` — define the outcome after correcting an excessive seat count.

## Impact

The group feature gains one regression scenario. No backend, payment or deployment changes.
