# Workshop campaign

## Purpose

Check the free workshop signup and the local analytics event contract. The demo does not send registrations or events to an external service.

## Requirements

### Requirement: REQ-CAMP-001 Consent and attribution
Risk: critical | impact=5 | likelihood=2 | Consent controls analytics disclosure.
Critical override: Privacy requires explicit consent even for rare failures.

A valid signup SHALL succeed regardless of analytics consent. Only an opt-in SHALL publish a single workshop_signup event containing the campaign and no email.

#### Scenario: Opt out
- **WHEN** a visitor reserves a seat without consent
- **THEN** the page confirms the reservation and the event list remains empty

#### Scenario: Opt in
- **WHEN** a visitor signs up from the winter campaign with consent
- **THEN** the page confirms the reservation and records exactly one workshop_signup event attributed to winter without personal data

### Requirement: REQ-CAMP-002 Invalid email
Risk: critical | impact=4 | likelihood=4 | Invalid submissions corrupt both registration and conversion counts.

An invalid email SHALL block confirmation and conversion tracking.

#### Scenario: Invalid submission with consent
- **WHEN** a visitor submits an invalid email with consent
- **THEN** the email field is invalid, no confirmation appears and the event list stays empty

### Requirement: REQ-CAMP-003 Mobile layout
Risk: high | impact=4 | likelihood=3 | Narrow screens can hide the registration action.

The reservation button SHALL fit horizontally in a 375 pixel viewport.

#### Scenario: Narrow screen
- **WHEN** the campaign opens at 375 by 812 pixels
- **THEN** the full button fits horizontally and the page has no horizontal overflow

### Requirement: REQ-CAMP-004 Automated accessibility
Risk: high | impact=4 | likelihood=3 | Template changes can introduce barriers to registration.

The initial signup page SHALL have no violations reported by the project's automated axe-core scan.

#### Scenario: Initial page
- **WHEN** axe-core scans the signup page before any interaction
- **THEN** the violations list is empty
