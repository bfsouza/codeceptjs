Feature: Group workshop booking
  As a workshop organizer
  I want to check capacity and pricing before confirming a group booking

  Background:
    Given I open group bookings

  @smoke @REQ-BOOK-001 @REQ-BOOK-002 @REQ-BOOK-003 @critical
  Scenario: Confirm a discounted booking at the evening capacity limit
    When I choose 2 seats for "Evening"
    And I enter promo code "LEARN20"
    And I request a review
    Then the review shows "Evening" for 2 seats with subtotal "$80.00", discount "$16.00" and total "$64.00"
    When I confirm the booking
    Then my confirmation shows "Evening" for 2 seats at "$64.00"

  @REQ-BOOK-001 @high
  Scenario Outline: Reject requests above capacity for <session>
    When I choose <requested> seats for "<session>"
    And I request a review
    Then the booking is blocked with "Only <available> seats available."

    Examples:
      | session | requested | available |
      | Morning | 5         | 4         |
      | Evening | 3         | 2         |

  @REQ-BOOK-004 @medium
  Scenario: Reduce an over-capacity request before review
    When I choose 3 seats for "Evening"
    And I request a review
    Then the booking is blocked with "Only 2 seats available."
    When I choose 2 seats for "Evening"
    And I request a review
    Then the review shows "Evening" for 2 seats with subtotal "$80.00", discount "$0.00" and total "$80.00"
    When I confirm the booking
    Then my confirmation shows "Evening" for 2 seats at "$80.00"

  @REQ-BOOK-002 @high
  Scenario: Correct an invalid promo code without losing the selection
    When I choose 4 seats for "Morning"
    And I enter promo code "EXPIRED"
    And I request a review
    Then the booking is blocked with "Invalid promo code."
    When I enter promo code "learn20"
    And I request a review
    Then the review shows "Morning" for 4 seats with subtotal "$100.00", discount "$20.00" and total "$80.00"

  @REQ-BOOK-002 @REQ-BOOK-003 @critical
  Scenario: Recalculate the discount after editing a booking
    When I choose 2 seats for "Evening"
    And I enter promo code "LEARN20"
    And I request a review
    And I edit the booking
    Then the form retains 2 seats for "Evening" and code "LEARN20"
    When I choose 3 seats for "Morning"
    And I request a review
    Then the review shows "Morning" for 3 seats with subtotal "$75.00", discount "$15.00" and total "$60.00"

  @REQ-BOOK-002 @high
  Scenario: Charge the regular price without a promo code
    When I choose 1 seat for "Morning"
    And I request a review
    Then the review shows "Morning" for 1 seat with subtotal "$25.00", discount "$0.00" and total "$25.00"
