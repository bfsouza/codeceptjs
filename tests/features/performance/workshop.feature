@performance
Feature: Workshop navigation performance

  @REQ-PERF-001 @high
  Scenario Outline: Check <page> navigation on <profile>
    When Lighthouse measures "<page>" on "<profile>" three times
    Then the median metrics meet the blocking performance budgets

    Examples:
      | page       | profile |
      | index.html | mobile  |
      | group.html | mobile  |
      | index.html | desktop |
      | group.html | desktop |
