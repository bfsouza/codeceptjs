# Workshop performance

## Purpose

Detect load regressions before releasing changes to the workshop pages.

## Requirements

### Requirement: REQ-PERF-001 Mobile and desktop navigation budgets
Risk: high | impact=4 | likelihood=3 | Slow or unstable rendering can prevent campaign signup and booking.

Each page and device profile SHALL have three valid Lighthouse samples. The median of each metric SHALL satisfy the blocking limits in performance/budgets.json. Advisory overruns SHALL appear in the report.

#### Scenario: Blocking regression
- **WHEN** a median exceeds a blocking limit or measurement evidence is incomplete
- **THEN** the performance job fails and preserves available evidence
