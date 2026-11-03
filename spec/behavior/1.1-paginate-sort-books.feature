@REQ-F-01 @REQ-F-02 @REQ-F-03 @REQ-F-04 @REQ-F-05 @REQ-F-06 @REQ-F-07 @REQ-F-08 @REQ-F-09
Feature: GET /books — pagination and sorting
  As an API consumer
  I want GET /books to support page, limit, sort, and order query parameters
  So that I can browse the catalogue efficiently without loading all books at once

  Background:
    Given the bookshelf-api is running
    And the store is seeded with 4 books:
      | id | title                                   | author            | year |
      |  1 | Designing Data-Intensive Applications   | Martin Kleppmann  | 2017 |
      |  2 | The Pragmatic Programmer                | Andrew Hunt       | 1999 |
      |  3 | Refactoring                             | Martin Fowler     | 1999 |
      |  4 | Accelerate                              | Nicole Forsgren   | 2018 |

  @AC-1
  Scenario: Default response shape — no query params
    When I send GET /books with no query parameters
    Then the response status is 200
    And the response body is a JSON object with keys: total, page, limit, data
    And total equals 4
    And page equals 1
    And limit equals 20
    And data contains all 4 books sorted by title ascending

  @AC-2
  Scenario: Pagination — second page of 2
    When I send GET /books?page=2&limit=2
    Then the response status is 200
    And total equals 4
    And page equals 2
    And limit equals 2
    And data contains exactly 2 books (books 3 and 4 when sorted by title asc)

  @AC-3
  Scenario: Sort by author ascending
    When I send GET /books?sort=author&order=asc
    Then the response status is 200
    And data is ordered by author ascending (case-insensitive)

  @AC-3
  Scenario: Sort by year descending
    When I send GET /books?sort=year&order=desc
    Then the response status is 200
    And data is ordered by year descending

  @AC-4
  Scenario: Page beyond available data returns empty data array
    When I send GET /books?page=999
    Then the response status is 200
    And total equals 4
    And page equals 999
    And data is an empty array

  @AC-5
  Scenario: Invalid sort value returns 400
    When I send GET /books?sort=invalid
    Then the response status is 400
    And the response body contains an "error" field with a descriptive message

  @AC-5
  Scenario: Invalid order value returns 400
    When I send GET /books?order=sideways
    Then the response status is 400
    And the response body contains an "error" field with a descriptive message

  @AC-5
  Scenario: Non-integer page returns 400
    When I send GET /books?page=abc
    Then the response status is 400
    And the response body contains an "error" field with a descriptive message

  @AC-5
  Scenario: limit out of range (0) returns 400
    When I send GET /books?limit=0
    Then the response status is 400
    And the response body contains an "error" field with a descriptive message

  @AC-5
  Scenario: limit out of range (51) returns 400
    When I send GET /books?limit=51
    Then the response status is 400
    And the response body contains an "error" field with a descriptive message
