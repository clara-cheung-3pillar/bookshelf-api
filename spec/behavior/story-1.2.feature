Feature: Match books by year for 4-digit search queries

  Background:
    Given the bookshelf is seeded with the standard four books:
      | id | title                                    | author           | year |
      | 1  | Designing Data-Intensive Applications    | Martin Kleppmann | 2017 |
      | 2  | The Pragmatic Programmer                 | Andrew Hunt      | 1999 |
      | 3  | Refactoring                              | Martin Fowler    | 1999 |
      | 4  | Accelerate                               | Nicole Forsgren  | 2018 |
    And the API is running

  @AC-1.2.1
  Scenario: 4-digit year query returns all books published in that year
    When the client sends GET /books?q=1999
    Then the response status is 200
    And the response body contains exactly 2 books
    And the books include "The Pragmatic Programmer" (year 1999)
    And the books include "Refactoring" (year 1999)
    And the books do NOT include "Designing Data-Intensive Applications" (year 2017)
    And the books do NOT include "Accelerate" (year 2018)

  @AC-1.2.1
  Scenario: 4-digit year query with no matching year returns empty array
    When the client sends GET /books?q=2000
    Then the response status is 200
    And the response body is an empty JSON array []

  @AC-1.2.2
  Scenario: 2-digit numeric query does NOT trigger year matching
    When the client sends GET /books?q=99
    Then the response status is 200
    And the response body is an empty JSON array []
    And the books with year 1999 are NOT returned

  @AC-1.2.2
  Scenario: 3-digit numeric query does NOT trigger year matching
    When the client sends GET /books?q=199
    Then the response status is 200
    And the response body is an empty JSON array []

  @AC-1.2.2
  Scenario: 5-digit numeric query does NOT trigger year matching
    When the client sends GET /books?q=19990
    Then the response status is 200
    And the response body is an empty JSON array []

  @AC-1.2.3
  Scenario: All search tests pass (year matching tests included)
    Given the test suite includes tests for year matching (AC-1.2.1) and the 4-digit guard (AC-1.2.2)
    When the test suite is run with node --test test/books.test.js
    Then all tests pass with exit code 0
    And at least one test covers "searchBooks returns books by year"
    And at least one test covers "searchBooks does not treat non-4-digit numbers as years"
