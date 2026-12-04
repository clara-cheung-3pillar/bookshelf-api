Feature: Add Integration Test for GET /books/count
  As a QA engineer,
  I want to add an integration test for the GET /books/count endpoint,
  So that the endpoint's correctness is verified and regressions are detected.

  Background:
    Given the bookshelf-api service is running
    Given the BookStore contains 4 seeded books
    And the GET /books/count endpoint is implemented

  @AC-1
  Scenario: Integration test is added to the test suite
    When the test suite is examined
    Then a new integration test for GET /books/count exists
    And the test is located in the test/ directory following existing patterns
    And the test file can be executed by npm test

  @AC-2
  Scenario: Test verifies HTTP 200 status code
    When the GET /books/count integration test is executed
    Then the test verifies that GET /books/count returns HTTP 200 status code
    And the test passes when the endpoint returns 200
    And the test fails when the endpoint returns any other status code

  @AC-3
  Scenario: Test verifies response body is valid JSON with correct shape
    When the GET /books/count integration test is executed
    Then the test verifies the response body is valid JSON
    And the test verifies the response has a "count" field
    And the test verifies the "count" field is a number
    And the test passes when the response matches {"count": <number>}
    And the test fails when the response is malformed or missing the count field

  @AC-4
  Scenario: Test verifies count value matches store state
    When the GET /books/count integration test is executed
    Then the test retrieves the count from GET /books/count
    And the test verifies the count equals 4 (the seeded test store size)
    And the test passes when the count matches the actual store length
    And the test fails when the count does not match

  @AC-5
  Scenario: All 7 tests pass unchanged
    Given the original test suite with 6 passing tests
    When the new integration test for GET /books/count is added
    Then the full test suite contains 7 tests (6 original + 1 new)
    And all 7 tests pass when npm test is run
    And no existing tests are modified or broken by the new test
