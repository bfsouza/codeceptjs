@quality @REQ-PERF-001 @high
Feature: Performance budget decisions

  Scenario Outline: Evaluate <metric> across three runs with values <values>
    When the performance samples for "<metric>" are "<values>"
    Then the budget decision is "<status>"

    Examples:
      | metric   | values          | status  |
      | LCP_ms   | 2500,4000,1000  | pass    |
      | LCP_ms   | 1000,2501,4000  | error   |
      | CLS      | 0.15,0.2,0      | error   |
      | TBT_ms   | 200,201,202     | error   |
      | Score    | 89,91,88        | warning |
      | Requests | 51,50,52        | warning |
      | TBT_ms   | 10,20           | invalid |
      | CLS      | 0,missing,0     | invalid |
