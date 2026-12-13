@integration
Feature: Workshop forms and local application logic

  @REQ-BOOK-001 @REQ-BOOK-002 @high
  Scenario Outline: Review <seats> seats for <session> with code "<code>"
    When the booking form submits <seats> seats for "<session>" with "<code>"
    Then the review total is "<total>" and the booking error is "<error>"

    Examples:
      | session | seats | code    | total  | error                   |
      | Morning | 1     |         | $25.00 |                         |
      | Evening | 2     | learn20 | $64.00 |                         |
      | Morning | 5     |         |        | Only 4 seats available. |
      | Evening | 3     |         |        | Only 2 seats available. |
      | Morning | 2     | OLD     |        | Invalid promo code.     |
      | Evening | 3     | OLD     |        | Only 2 seats available. |

  @REQ-CAMP-001 @REQ-CAMP-002 @critical
  Scenario Outline: Signup form handles <case>
    When the signup form submits "<email>" twice with consent "<consent>"
    Then the registration is "<status>" with <count> attributed events

    Examples:
      | case             | email               | consent | status   | count |
      | opted in         | user@example.test   | yes     | reserved | 1     |
      | opted out        | user@example.test   | no      | reserved | 0     |
      | missing address  |                     | yes     | blocked  | 0     |
      | missing domain   | visitor@            | yes     | blocked  | 0     |
      | malformed domain | user@bad..test      | yes     | blocked  | 0     |
