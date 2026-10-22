Feature: Document the ?q search parameter in the README

  Background:
    Given the README.md file exists at the repository root
    And it contains an Endpoints table

  @AC-1.3.1
  Scenario: README states that ?q matches title and author case-insensitively
    When a reader opens the README.md file
    Then the GET /books row in the Endpoints table references the ?q parameter
    And the description explicitly states that matching is case-insensitive
    And the description mentions that title is matched
    And the description mentions that author is matched

  @AC-1.3.2
  Scenario: README states that a 4-digit query also matches by year
    When a reader opens the README.md file
    Then the GET /books row in the Endpoints table references year matching
    And the description states that a 4-digit query (or "4-digit number") matches by year
