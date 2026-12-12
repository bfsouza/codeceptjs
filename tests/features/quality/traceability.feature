Feature: Requirements traceability
  As a reviewer
  I want the coverage report to flag invalid links and count each scenario once

  Background:
    Given a requirement "REQ-DEMO-001" linked to one scenario

  @REQ-TRACE-001
  Scenario: A repeated tag counts as one link
    When the same requirement tag is added again
    Then the matrix reports one linked scenario and no errors

  @REQ-TRACE-002
  Scenario: A broken link identifies both the unknown ID and the uncovered requirement
    When the scenario references only "REQ-DEMO-002"
    Then the matrix reports no linked requirements
    And the only errors are "Unknown ID REQ-DEMO-002 in Example" and "No scenario for REQ-DEMO-001"

  @REQ-TRACE-003
  Scenario: Reject duplicate requirement IDs
    When another specification declares the same requirement ID
    Then the matrix reports "Duplicate ID: REQ-DEMO-001"

  @REQ-TRACE-003
  Scenario: Reject a heading without a valid requirement ID
    When the requirement heading is replaced with "Missing ID"
    Then the matrix reports "sample.md invalid requirement: Missing ID"

  @REQ-TRACE-003
  Scenario: Reject a scenario without a requirement tag
    When an untagged scenario named "Unlinked" is added
    Then the matrix reports "Missing requirement tag: Unlinked"
