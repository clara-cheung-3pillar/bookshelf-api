# Story 2.2 — Return 404 when there is no oldest book
# Covers: REQ-F-12, REQ-F-13, REQ-NF-05, REQ-NF-08
# The "books exist but none has a usable year" flavour of AC-2 needs Story 2.4; it is the
# cycle-level journey in spec/behavior.feature (B3 tier).

Feature: Return 404 when there is no oldest book

  @AC-1
  Scenario: An empty shelf has no oldest book
    Given the bookshelf is empty
    When a client requests GET /books/oldest
    Then the response status is 404
    And the response body is exactly {"error":"No books found"}

  @AC-2
  Scenario: Whenever no book qualifies as the oldest, the answer is the same 404
    Given no book on the shelf qualifies as the oldest
    When a client requests GET /books/oldest
    Then the response status is 404
    And the response body is exactly {"error":"No books found"}

  @AC-3
  Scenario: The 404 carries no internal detail
    Given the bookshelf is empty
    When a client requests GET /books/oldest
    Then the response body has exactly one field, "error"
    And the response body contains no stack trace, file path or exception name

  @AC-4
  Scenario: The 404 case is covered by the automated test suite
    When the project's test suite is run with "npm test"
    Then it includes a passing test that empties the store and expects 404 with {"error":"No books found"}
    And the run exits with code 0
