@e2e
Feature: Workshop campaign
  As a visitor
  I want to reserve a seat and control how my signup is tracked

  Background:
    Given I open the "winter" workshop campaign

  @smoke @REQ-CAMP-001 @critical
  Scenario: Registration works without analytics consent
    When I reserve a seat using "visitor@example.test" without analytics consent
    Then my seat is reserved
    And no analytics events are recorded

  @smoke @REQ-CAMP-001 @critical
  Scenario: Opt-in records one attributed conversion without email
    When I reserve a seat using "visitor@example.test" with analytics consent
    Then my seat is reserved
    And exactly one signup is attributed to "winter" without personal data

  @smoke @REQ-CAMP-002 @critical
  Scenario: Invalid email blocks registration and conversion
    When I reserve a seat using "invalid" with analytics consent
    Then the email is invalid and the reservation is not confirmed
    And no analytics events are recorded

  @REQ-CAMP-003 @high
  Scenario: Mobile layout keeps the CTA inside the viewport
    Then the reservation button fits without horizontal scrolling at 375 by 812 pixels

  @REQ-CAMP-004 @high
  Scenario: Landing page passes automated accessibility checks
    Then the campaign has no automated accessibility violations
