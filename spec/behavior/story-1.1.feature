Feature: Search bookshelf by title and author

  Background:
    Given the bookshelf is seeded with the standard four books:
      | id | title                                    | author           | year |
      | 1  | Designing Data-Intensive Applications    | Martin Kleppmann | 2017 |
      | 2  | The Pragmatic Programmer                 | Andrew Hunt      | 1999 |
      | 3  | Refactoring                              | Martin Fowler    | 1999 |
      | 4  | Accelerate                               | Nicole Forsgren  | 2018 |
    And the API is running

  @AC-1.1.1
  Scenario: GET /books with no query parameter returns all books unchanged
    When the client sends GET /books with no query parameters
    Then the response status is 200
    And the response body is a JSON array containing all 4 seeded books
    And the response shape is identical to a request before the ?q parameter was added

  @AC-1.1.1
  Scenario: Unfiltered path does not run filtering logic
    When the client sends GET /books with no query parameters
    Then the response is produced by listBooks() with no filtering applied
    And no call to searchBooks() occurs

  @AC-1.1.2
  Scenario: Search by partial title (lowercase) returns matching books
    When the client sends GET /books?q=pragmatic
    Then the response status is 200
    And the response body contains exactly 1 book
    And that book's title is "The Pragmatic Programmer"

  @AC-1.1.2
  Scenario: Search by partial title finds no match and returns empty array
    When the client sends GET /books?q=nonexistentxyz
    Then the response status is 200
    And the response body is an empty JSON array []

  @AC-1.1.3
  Scenario: Title search is case-insensitive — uppercase query returns same result as lowercase
    When the client sends GET /books?q=PRAGMATIC
    Then the response status is 200
    And the response body contains exactly 1 book
    And that book's title is "The Pragmatic Programmer"

  @AC-1.1.3
  Scenario: Title search is case-insensitive — mixed-case query returns same result
    When the client sends GET /books?q=Pragmatic
    Then the response status is 200
    And the response body contains exactly 1 book
    And that book's title is "The Pragmatic Programmer"

  @AC-1.1.4
  Scenario: Search by partial author name returns all matching books
    When the client sends GET /books?q=martin
    Then the response status is 200
    And the response body contains exactly 2 books
    And the books include "Designing Data-Intensive Applications" (author: Martin Kleppmann)
    And the books include "Refactoring" (author: Martin Fowler)

  @AC-1.1.4
  Scenario: Author search is case-insensitive — uppercase query returns same matches
    When the client sends GET /books?q=MARTIN
    Then the response status is 200
    And the response body contains exactly 2 books

  @AC-1.1.5
  Scenario: Search with no matching results returns 200 with empty array, not 404
    When the client sends GET /books?q=zzz-guaranteed-no-match
    Then the response status is 200
    And the response body is an empty JSON array []
    And the response is NOT a 404 error
