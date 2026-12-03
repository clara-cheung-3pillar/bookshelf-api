Feature: Health Check Endpoint
  As a DevOps engineer monitoring the bookshelf-api service
  I want a simple health check endpoint that returns a consistent OK status
  So that I can verify the service is running and include it in uptime monitoring dashboards

  Background:
    Given the bookshelf-api service is running
    And the service is accessible via HTTP at its configured host and port

  @AC-1
  Scenario: Health endpoint is accessible at GET /health
    When I send a GET request to the path /health
    Then the request is routed successfully to the health endpoint
    And the endpoint responds without error

  @AC-2
  Scenario: Health endpoint returns HTTP 200 status code
    When I send a GET request to /health
    Then the HTTP response status code is 200

  @AC-3
  Scenario: Health endpoint returns JSON response with status ok
    When I send a GET request to /health
    Then the response Content-Type header is application/json
    And the response body is a valid JSON object
    And the JSON object contains the field "status"
    And the "status" field has the exact value "ok"

  @AC-4
  Scenario: Health endpoint requires no authentication
    Given I am an unauthenticated client
    When I send a GET request to /health
    Then the HTTP response status code is 200
    And I receive the full response body without rejection

  @AC-5
  Scenario: Health endpoint is covered by unit test
    Given a unit test exists for the GET /health endpoint
    When the test suite runs
    Then the test validates the endpoint returns HTTP 200
    And the test validates the response body is {"status": "ok"}
    And all tests pass
