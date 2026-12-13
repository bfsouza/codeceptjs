@unit
Feature: Workshop rules

  @REQ-BOOK-001 @high
  Scenario Outline: Check <seats> seats against capacity <limit>
    When I check <seats> seats against a limit of <limit>
    Then the capacity message is "<message>"

    Examples:
      | seats | limit | message                            |
      | 0     | 4     | Choose a positive number of seats. |
      | 1     | 4     |                                    |
      | 4     | 4     |                                    |
      | 5     | 4     | Only 4 seats available.            |
      | 2     | 2     |                                    |
      | 3     | 2     | Only 2 seats available.            |

  @REQ-BOOK-002 @high
  Scenario Outline: Recognize a <type> promotion
    When I look up promotion "<code>"
    Then the promotion rate is "<rate>"

    Examples:
      | type       | code      | rate    |
      | missing    |           | 0       |
      | uppercase  | LEARN20   | 20      |
      | lowercase  | learn20   | 20      |
      | mixed case | LeArN20   | 20      |
      | expired    | EXPIRED   | invalid |
      | suffix     | LEARN200  | invalid |

  @REQ-BOOK-002 @high
  Scenario Outline: Price <seats> seats at <cents> cents with <rate> percent off
    When I price <seats> seats at <cents> cents with <rate> percent off
    Then the amounts in cents are <subtotal> before discount, <discount> saved and <total> due

    Examples:
      | seats | cents | rate | subtotal | discount | total |
      | 1     | 2500  | 0    | 2500     | 0        | 2500  |
      | 2     | 4000  | 0    | 8000     | 0        | 8000  |
      | 4     | 2500  | 20   | 10000    | 2000     | 8000  |
      | 2     | 4000  | 20   | 8000     | 1600     | 6400  |
      | 1     | 2502  | 20   | 2502     | 500      | 2002  |
      | 1     | 2503  | 20   | 2503     | 501      | 2002  |

  @REQ-CAMP-001 @critical
  Scenario Outline: Build attribution for <case>
    When analytics consent is "<consent>" for query "<query>"
    Then the conversion campaign is "<expected>"

    Examples:
      | case             | consent | query                                    | expected    |
      | opt out          | no      | ?utm_campaign=winter                     | no event    |
      | missing campaign | yes     | ?source=web                              | absent      |
      | encoded name     | yes     | ?utm_campaign=spring%20sale              | spring sale |
      | repeated key     | yes     | ?utm_campaign=first&utm_campaign=second   | first       |
      | unrelated email  | yes     | ?email=private@test.ca&utm_campaign=fall | fall        |
