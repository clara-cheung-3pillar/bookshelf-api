# Story 2.4 — Skip books without a usable publication year
# Covers: REQ-F-11, REQ-F-12, REQ-F-13, REQ-NF-05
# The HTTP 404 for "no usable year at all" needs Story 2.2; it is the cycle-level journey in
# spec/behavior.feature (B3 tier). Here AC-2 is checked at the store's oldest-book lookup.

Feature: Skip books without a usable publication year

  @AC-1
  Scenario Outline: A book with an unusable year is never chosen
    Given the bookshelf is empty
    And a book "Odd" by "A" is added with <odd_year>
    And a book "Real" by "B" is added with year 2001
    When a client requests GET /books/oldest
    Then the response status is 200
    And the response body has title "Real" and year 2001

    Examples:
      | odd_year            |
      | no year             |
      | year null           |
      | year "1999" as text |
      | year 1999.5         |

  @AC-1
  Scenario: Among several books, the oldest one with an integer year is returned
    Given the bookshelf is empty
    And a book "Text Year" by "A" is added with year "1200" as text
    And a book "Classic" by "B" is added with year 1813
    And a book "No Year" by "C" is added with no year
    And a book "Recent" by "D" is added with year 2020
    When a client requests GET /books/oldest
    Then the response body has title "Classic" and year 1813

  @AC-2
  Scenario: When no book has an integer year, the lookup finds no book
    Given the bookshelf is empty
    And a book "Odd One" by "A" is added with no year
    And a book "Odd Two" by "B" is added with year "1999" as text
    When the store is asked for the oldest book
    Then no book is found

  @AC-3
  Scenario: Skipping unusable years is covered by the automated test suite
    When the project's test suite is run with "npm test"
    Then it includes passing tests for missing, null, text and fractional years and for a shelf with no usable year
    And the run exits with code 0
