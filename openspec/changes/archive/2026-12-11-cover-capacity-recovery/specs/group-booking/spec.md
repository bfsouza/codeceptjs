## ADDED Requirements

### Requirement: Capacity error recovery
After a capacity rejection, the form SHALL allow a corrected request within the limit to reach review and confirmation without a page reload.

#### Scenario: Reduce an over-capacity request before review
- **WHEN** the organizer requests three Evening seats
- **THEN** the form reports two seats available and blocks confirmation
- **WHEN** the organizer reduces the request to two seats without a promo code
- **THEN** the review shows Evening, two seats, CAD 80 subtotal, zero discount and CAD 80 total
- **AND** confirming produces an Evening reservation summary for two seats at CAD 80
