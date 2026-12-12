# Group booking

## Purpose

Let workshop organizers check availability, review the price in CAD and confirm a simulated reservation. The demo does not collect payments or persist inventory.

## Requirements

### Requirement: REQ-BOOK-001 Session capacity
Risk: high | impact=4 | likelihood=3 | Overbooking breaks capacity limits.

The booking form SHALL limit Morning to four seats and Evening to two. A request exceeding that limit SHALL show the available quantity and block confirmation.

#### Scenario: Too many seats
- **WHEN** an organizer requests five Morning seats or three Evening seats
- **THEN** the form reports four or two available seats respectively
- **AND** the organizer cannot confirm the request

### Requirement: REQ-BOOK-002 Pricing and promotion
Risk: high | impact=4 | likelihood=3 | Promotion errors change the amount charged.

The review SHALL charge CAD 25 per Morning seat and CAD 40 per Evening seat. A valid LEARN20 code SHALL reduce the subtotal by 20 percent regardless of letter case. An unknown code SHALL block review until corrected.

#### Scenario: Regular price
- **WHEN** the organizer reviews one Morning seat without a promo code
- **THEN** the subtotal and total are CAD 25 and the discount is zero

#### Scenario: Correct an invalid code
- **WHEN** the organizer requests four Morning seats with EXPIRED
- **THEN** the form reports an invalid code
- **WHEN** the organizer replaces it with learn20
- **THEN** the review shows a CAD 100 subtotal, CAD 20 discount and CAD 80 total

### Requirement: REQ-BOOK-003 Review and confirmation
Risk: critical | impact=5 | likelihood=4 | Editing a booking can leave a stale total at confirmation.

Editing SHALL preserve the selected session, seat count and promo code. The next review SHALL recalculate totals. Confirmation SHALL show the reviewed session, seat count and total.

#### Scenario: Change the session after review
- **WHEN** an organizer edits a discounted two-seat Evening booking
- **THEN** the original selection and LEARN20 remain available
- **WHEN** the organizer switches to three Morning seats
- **THEN** the next review shows CAD 75 less CAD 15 for a total of CAD 60

#### Scenario: Confirm at capacity
- **WHEN** the organizer confirms two Evening seats with LEARN20
- **THEN** the confirmation shows Evening, two seats and CAD 64

### Requirement: REQ-BOOK-004 Capacity error recovery
Risk: medium | impact=3 | likelihood=2 | A blocked retry forces users to restart.

After a capacity rejection, the form SHALL allow a corrected request within the limit to reach review and confirmation without a page reload.

#### Scenario: Reduce an over-capacity request before review
- **WHEN** the organizer requests three Evening seats
- **THEN** the form reports two seats available and blocks confirmation
- **WHEN** the organizer reduces the request to two seats without a promo code
- **THEN** the review shows Evening, two seats, CAD 80 subtotal, zero discount and CAD 80 total
- **AND** confirming produces an Evening reservation summary for two seats at CAD 80
