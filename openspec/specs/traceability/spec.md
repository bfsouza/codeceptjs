# Requirements traceability

## Purpose

Make coverage reports dependable for reviewers of the workshop test suite.

## Requirements

### Requirement: REQ-TRACE-001 Unique links
The matrix SHALL count a scenario only once per requirement.

#### Scenario: Repeated tag
- **WHEN** the same scenario repeats a requirement tag
- **THEN** the requirement has one link and no duplicate error

### Requirement: REQ-TRACE-002 Broken links
The matrix SHALL identify unknown references and uncovered requirements independently.

#### Scenario: Reference to a nonexistent requirement
- **WHEN** the only scenario references an unknown ID
- **THEN** both the unknown ID and the uncovered requirement are reported

### Requirement: REQ-TRACE-003 Identifier validation
The matrix SHALL flag duplicate requirement IDs, invalid requirement headings and missing scenario tags.

#### Scenario: Invalid identifiers
- **WHEN** an ID is duplicated, a heading lacks a valid ID or a scenario has no requirement tag
- **THEN** the report identifies the specific problem
