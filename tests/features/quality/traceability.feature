@quality
Feature: Requirements traceability
  As a reviewer
  I want the coverage report to flag invalid links and count each scenario once

  Background:
    Given a requirement "REQ-DEMO-001" linked to one scenario

  @REQ-TRACE-001 @low
  Scenario: A repeated tag counts as one link
    When the same requirement tag is added again
    Then the matrix reports one linked scenario and no errors

  @REQ-TRACE-002 @high
  Scenario: A broken link identifies both the unknown ID and the uncovered requirement
    When the scenario references only "REQ-DEMO-002"
    Then the matrix reports no linked requirements
    And the only errors are "Unknown ID REQ-DEMO-002 in Example" and "No scenario for REQ-DEMO-001"

  @REQ-TRACE-003 @medium
  Scenario: Reject duplicate requirement IDs
    When another specification declares the same requirement ID
    Then the matrix reports "Duplicate ID: REQ-DEMO-001"

  @REQ-TRACE-003 @medium
  Scenario: Reject a heading without a valid requirement ID
    When the requirement heading is replaced with "Missing ID"
    Then the matrix reports "sample.md invalid requirement: Missing ID"

  @REQ-TRACE-003 @medium
  Scenario: Reject a scenario without a requirement tag
    When an untagged scenario named "Unlinked" is added
    Then the matrix reports "Missing requirement tag: Unlinked"

  @REQ-TRACE-004 @high
  Scenario Outline: Validate risk policy for <case>
    When I assess "<risk>" with tags "<tags>" in "<suite>"
    Then the risk gate returns "<result>"

    Examples:
      | case             | risk                                                        | tags             | suite   | result                              |
      | critical smoke   | critical \| impact=4 \| likelihood=4 \| Checkout             | @critical @smoke | browser | pass                                |
      | regression only  | critical \| impact=4 \| likelihood=4 \| Checkout             | @critical        | browser | Missing browser smoke: REQ-DEMO-001 |
      | wrong suite      | critical \| impact=4 \| likelihood=4 \| Checkout             | @critical @smoke | quality | Missing browser smoke: REQ-DEMO-001 |
      | privacy override | critical \| impact=5 \| likelihood=1 \| Consent / Privacy    | @critical        | browser | Missing browser smoke: REQ-DEMO-001 |
      | invalid score    | high \| impact=6 \| likelihood=2 \| Checkout                 | @high            | browser | Invalid risk metadata: REQ-DEMO-001 |
      | wrong tag        | high \| impact=5 \| likelihood=3 \| Checkout                 | @medium          | browser | Expected only @high for Example     |
      | wrong level      | low \| impact=5 \| likelihood=2 \| Checkout                  | @high            | browser | REQ-DEMO-001 expected risk high     |

  @REQ-TRACE-005 @high
  Scenario Outline: Aggregate <level> evidence with a second browser marked <state> during <suite>
    When a "<level>" requirement passes once and the second browser is "<state>" during "<suite>"
    Then the execution status is "<status>" and the recommendation is "<decision>"

    Examples:
      | level    | state   | suite      | status       | decision                          |
      | critical | missing | regression | Incomplete   | Block release                     |
      | critical | skipped | regression | Incomplete   | Block release                     |
      | critical | failure | regression | Failed       | Block release                     |
      | high     | error   | regression | Failed       | Review required                   |
      | high     | passed  | regression | Passed       | Selected checks passed            |
      | high     | missing | smoke      | Out of scope | Smoke passed - regression pending |

  @REQ-TRACE-005 @high
  Scenario Outline: A passing browser cannot hide a failing <layer> check
    When a critical browser check passes but a "<layer>" check fails
    Then the execution status is "Failed" and the recommendation is "Block release"

    Examples:
      | layer       |
      | unit        |
      | integration |

  @REQ-TRACE-005 @high
  Scenario Outline: Consolidate a <state> worker result
    When the worker returns a "<state>" scenario
    Then the consolidated JUnit outcome is "<outcome>"

    Examples:
      | state     | outcome    |
      | passed    | Passed     |
      | failed    | Failed     |
      | skipped   | Failed     |
      | missing   | Failed     |
      | duplicate | rejected   |
      | no Allure | Failed     |
