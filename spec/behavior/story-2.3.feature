# Story 2.3 — Break ties on the earliest year by lowest id
# Covers: REQ-F-10, REQ-F-13, REQ-NF-05

Feature: Break ties on the earliest year by lowest id

  @AC-1
  Scenario Outline: Several books share the earliest year
    Given the bookshelf is empty
    And a book "<first>" by "A" is added with year <first_year>
    And a book "<second>" by "B" is added with year <second_year>
    And a book "<third>" by "C" is added with year <third_year>
    When a client requests GET /books/oldest
    Then the response status is 200
    And the response body has id <expected_id> and title "<expected_title>"

    Examples:
      | first   | first_year | second  | second_year | third   | third_year | expected_id | expected_title |
      | Late    | 2005       | Twin A  | 1999        | Twin B  | 1999       | 2           | Twin A         |
      | Early A | 1999       | Middle  | 2010        | Early B | 1999       | 1           | Early A        |
      | Same A  | 1984       | Same B  | 1984        | Same C  | 1984       | 1           | Same A         |

  @AC-2
  Scenario: With the seed data the first 1999 book wins
    Given the bookshelf holds its seed data
    When a client requests GET /books/oldest
    Then the response status is 200
    And the response body has id 2, title "The Pragmatic Programmer" and year 1999

  @AC-2
  Scenario: The tie-break is stable across calls
    Given the bookshelf holds its seed data
    When a client requests GET /books/oldest 5 times
    Then every response has id 2

  @AC-3
  Scenario: The tie-break is covered by the automated test suite
    When the project's test suite is run with "npm test"
    Then it includes passing tests for a tie on the earliest year and for the seed data
    And the run exits with code 0
