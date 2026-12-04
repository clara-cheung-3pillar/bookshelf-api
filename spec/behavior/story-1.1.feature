Feature: Implement GET /books/count Endpoint
  As an API developer,
  I want to implement a new GET /books/count endpoint,
  So that the API exposes a simple, fast query to retrieve the total book count.

  Background:
    Given the bookshelf-api service is running
    And the BookStore contains 4 seeded books
    And no existing endpoints or tests are modified
    And the implementation follows existing code patterns in src/app.js

  @AC-1
  Scenario: Endpoint GET /books/count is registered and responds with HTTP 200
    When a client sends a GET request to /books/count
    Then the HTTP response status code is 200
    And the response is returned successfully

  @AC-2
  Scenario: Response body is valid JSON with correct shape
    When a client sends a GET request to /books/count
    Then the response body is valid JSON
    And the response has a "count" field
    And the "count" field is a number

  @AC-3
  Scenario: Count value reflects current store state
    When a client sends a GET request to /books/count
    Then the response body contains "count": 4
    And the count value matches the total number of books in the store

  @AC-4
  Scenario: No existing endpoints or tests are modified
    Given the original test suite has 6 tests (3 store unit tests + 3 health endpoint tests)
    When the new GET /books/count endpoint is implemented
    Then no changes are made to src/app.js endpoints other than adding GET /books/count
    And no changes are made to existing test files
    And the original 6 tests continue to pass unchanged

  @AC-5
  Scenario: Implementation follows existing code patterns
    Given the existing GET /health endpoint in src/app.js
    When the GET /books/count endpoint is implemented
    Then the handler function signature matches the pattern used by GET /health
    And the route registration matches the pattern used by GET /health
    And the response JSON structure follows the pattern used by GET /health
