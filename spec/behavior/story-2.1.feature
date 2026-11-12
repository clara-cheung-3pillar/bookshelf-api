@REQ-F-07 @REQ-F-08 @REQ-F-09 @REQ-F-10 @REQ-F-11 @REQ-F-12 @REQ-NF-05 @REQ-NF-06 @REQ-NF-07 @REQ-NF-08
Feature: Random book (GET /books/random)
  As an API consumer of bookshelf-api
  I want GET /books/random to return one book from the shelf at random
  So that I can suggest a book without fetching and sampling the whole list

  Background:
    Given the bookshelf-api is running locally

  @AC-1
  Scenario: A random book is returned when the shelf has books
    Given the store holds the 4 seeded books
    When I send GET /books/random
    Then the response status is 200
    And the response Content-Type is application/json
    And the response body equals one of the 4 books returned by GET /books
    And the response body has the fields "id", "title", "author", "year" and "available"

  @AC-2
  Scenario: The lowest random value picks the first book
    Given the store holds the 4 seeded books
    And the random source returns 0
    When I send GET /books/random
    Then the response body has "id" 1 and "title" "Designing Data-Intensive Applications"

  @AC-2
  Scenario: The highest random value picks the last book
    Given the store holds the 4 seeded books
    And the random source returns 0.9999
    When I send GET /books/random
    Then the response body has "id" 4 and "title" "Accelerate"

  @AC-2
  Scenario: A book that is on loan can still be picked
    Given the only book in the store is "Refactoring" and it is on loan
    When I send GET /books/random
    Then the response status is 200
    And the response body has "title" "Refactoring" and "available" false

  @AC-3
  Scenario: An empty shelf returns 404 with a fixed error message
    Given the store holds no books
    When I send GET /books/random
    Then the response status is 404
    And the response body is exactly {"error": "No books"}
    And the response body contains no stack trace

  @AC-4
  Scenario: The random route is not treated as a book id
    Given the store holds the 4 seeded books
    When I send GET /books/random
    Then the response body is not {"error": "Book not found"}

  @AC-4
  Scenario: Fetching a book by id still works
    Given the store holds the 4 seeded books
    When I send GET /books/1
    Then the response status is 200
    And the response body has "id" 1

  @AC-5
  Scenario: The unit test suite covers the endpoint and runs on the current Node version
    Given the test suite includes tests for GET /books/random
    When I run "npm test"
    Then the command exits with code 0
    And the tests for the 200 case and the 404 case pass
    And package.json lists no new dependencies
