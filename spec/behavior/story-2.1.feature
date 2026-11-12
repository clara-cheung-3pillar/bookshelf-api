# Story 2.1 — Return the oldest book
# Covers: REQ-F-07, REQ-F-08, REQ-F-09, REQ-F-13, REQ-NF-05, REQ-NF-06, REQ-NF-07, REQ-NF-08

Feature: Return the oldest book

  Background:
    Given the bookshelf is empty
    And a book "Book A" by "Author A" is added with year 2017
    And a book "Book B" by "Author B" is added with year 1990
    And a book "Book C" by "Author C" is added with year 2018

  @AC-1
  Scenario: The oldest book comes back as one book object
    When a client requests GET /books/oldest
    Then the response status is 200
    And the response body is a JSON object with exactly the fields "id", "title", "author", "year" and "available"

  @AC-2
  Scenario: The book with the smallest year is chosen
    When a client requests GET /books/oldest
    Then the response body has id 2, title "Book B" and year 1990

  @AC-3
  Scenario: The word "oldest" is not treated as a book id
    When a client requests GET /books/oldest
    Then the response status is 200
    And the response body has no "error" field

  @AC-3
  Scenario: Fetching a book by its numeric id still works
    When a client requests GET /books/3
    Then the response status is 200
    And the response body has id 3 and title "Book C"

  @AC-4
  Scenario: Asking for the oldest book changes nothing on the shelf
    When a client requests GET /books/oldest twice
    Then both responses are identical
    And GET /books still returns the same 3 books, all with "available" true

  @AC-4
  Scenario: The endpoint takes no input
    When a client requests GET /books/oldest?year=2018&author=Author%20C
    Then the response status is 200
    And the response body has id 2

  @AC-5
  Scenario: The 200 case is covered by the automated test suite
    When the project's test suite is run with "npm test"
    Then it includes passing tests for the 200 response shape and the smallest-year choice
    And the run exits with code 0
