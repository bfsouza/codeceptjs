# Requirements traceability

## Purpose

Make coverage reports dependable for reviewers of the workshop test suite.

## Requirements

### Requirement: REQ-TRACE-001 Unique links
Risk: low | impact=2 | likelihood=2 | Repeated tags inflate link counts.

The matrix SHALL count a scenario only once per requirement.

#### Scenario: Repeated tag
- **WHEN** the same scenario repeats a requirement tag
- **THEN** the requirement has one link and no duplicate error

### Requirement: REQ-TRACE-002 Broken links
Risk: high | impact=4 | likelihood=3 | Broken links conceal missing coverage.

The matrix SHALL identify unknown references and uncovered requirements independently.

#### Scenario: Reference to a nonexistent requirement
- **WHEN** the only scenario references an unknown ID
- **THEN** both the unknown ID and the uncovered requirement are reported

### Requirement: REQ-TRACE-003 Identifier validation
Risk: medium | impact=3 | likelihood=3 | Malformed IDs disrupt reporting.

The matrix SHALL flag duplicate requirement IDs, invalid requirement headings and missing scenario tags.

#### Scenario: Invalid identifiers
- **WHEN** an ID is duplicated, a heading lacks a valid ID or a scenario has no requirement tag
- **THEN** the report identifies the specific problem

### Requirement: REQ-TRACE-004 Risk classification
Risk: high | impact=4 | likelihood=3 | Missing smoke coverage can hide a release blocker.

The gate SHALL validate risk scores and scenario priorities and require browser smoke coverage for each critical requirement.

#### Scenario: Critical coverage gap
- **WHEN** a critical requirement has no browser smoke scenario
- **THEN** the gate fails and identifies the requirement
