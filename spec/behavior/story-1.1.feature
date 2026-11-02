# spec/behavior/story-1.1.feature
# Story 1.1 — Paginate and sort GET /books
# bookshelf-api: books-pagination-sorting cycle

Feature: Paginate and sort GET /books

  Background:
    Given the bookshelf API is running locally on the epic branch
    And the in-memory store is seeded with 4 books:
      | id | title                                    | author           | year |
      | 1  | Designing Data-Intensive Applications    | Martin Kleppmann | 2017 |
      | 2  | The Pragmatic Programmer                 | Andrew Hunt      | 1999 |
      | 3  | Refactoring                              | Martin Fowler    | 1999 |
      | 4  | Accelerate                               | Nicole Forsgren  | 2018 |

  @AC-1
  Scenario: Default response shape contains data envelope and total
    When a client sends GET /books with no query parameters
    Then the response status is 200
    And the response body is a JSON object with keys "data", "total", "page", "limit"
    And "total" equals 4
    And "page" equals 1
    And "limit" equals 10
    And "data" is an array of at most 10 book objects

  @AC-1
  Scenario: Response is not a bare array
    When a client sends GET /books with no query parameters
    Then the response body is NOT a JSON array

  @AC-2
  Scenario: Pagination slices books correctly
    When a client sends GET /books?page=2&limit=2
    Then the response status is 200
    And "data" contains exactly 2 books
    And "total" equals 4
    And "page" equals 2
    And "limit" equals 2
    And the books in "data" are the 3rd and 4th books in insertion order

  @AC-2
  Scenario: Requesting a page beyond the last page returns empty data with correct total
    When a client sends GET /books?page=99&limit=10
    Then the response status is 200
    And "data" is an empty array
    And "total" equals 4

  @AC-3
  Scenario: Sort by title ascending
    When a client sends GET /books?sort=title
    Then the response status is 200
    And the books in "data" are ordered by "title" ascending (case-insensitive)

  @AC-3
  Scenario: Sort by author ascending
    When a client sends GET /books?sort=author
    Then the response status is 200
    And the books in "data" are ordered by "author" ascending

  @AC-3
  Scenario: Sort by year ascending
    When a client sends GET /books?sort=year
    Then the response status is 200
    And the books in "data" are ordered by "year" ascending

  @AC-4
  Scenario: Sort by year descending
    When a client sends GET /books?sort=year&order=desc
    Then the response status is 200
    And the first book in "data" has year 2018
    And the last book in "data" has year 1999

  @AC-5
  Scenario: Invalid sort field returns 400
    When a client sends GET /books?sort=isbn
    Then the response status is 400
    And the response body contains an "error" field describing the invalid parameter

  @AC-5
  Scenario: page=0 returns 400
    When a client sends GET /books?page=0
    Then the response status is 400
    And the response body contains an "error" field

  @AC-5
  Scenario: limit=-1 returns 400
    When a client sends GET /books?limit=-1
    Then the response status is 400
    And the response body contains an "error" field

  @AC-5
  Scenario: Invalid order value returns 400
    When a client sends GET /books?order=sideways
    Then the response status is 400
    And the response body contains an "error" field
