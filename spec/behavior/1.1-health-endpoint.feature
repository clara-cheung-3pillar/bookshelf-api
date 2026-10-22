@REQ-F-01 @REQ-F-02 @REQ-F-03 @REQ-F-04 @REQ-F-05 @REQ-F-06
Feature: GET /health endpoint
  As a developer or service operator
  I want a GET /health endpoint
  So that I can confirm the service is alive and inspect its uptime and book count

  Background:
    Given the bookshelf-api is running locally with the seeded book catalogue

  @AC-1 @AC-2 @AC-3 @AC-4
  Scenario: Health check returns 200 with all three required fields
    When I send GET /health
    Then the response status is 200
    And the response Content-Type is application/json
    And the response body contains "status" equal to "ok"
    And the response body contains "uptimeSeconds" which is a finite number greater than or equal to 0
    And the response body contains "bookCount" which is a non-negative integer

  @AC-4 @REQ-F-05
  Scenario: bookCount reflects the current number of books in the store
    Given the store contains 4 seeded books
    When I send GET /health
    Then the response body "bookCount" is 4

  @AC-5 @REQ-F-06 @REQ-NF-02
  Scenario: Automated test covers the endpoint
    Given the test suite includes a test for GET /health
    When I run "node --test test/*.test.js"
    Then all tests pass including the health endpoint test
    And no new test dependencies are present in package.json
