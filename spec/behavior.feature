# Cycle-level journeys — books-oldest (Add GET /books/oldest)
# Journeys that need more than one story to pass. Run by the B3 tier on the last story.
# Per-story scenarios live in spec/behavior/story-2.N.feature and are not repeated here.
# REQ-F-07, REQ-F-13, REQ-NF-05..08 have no cross-story journey: each is owned by one story's ACs.

Feature: Asking the bookshelf for its oldest book, end to end

  @REQ-F-11 @REQ-F-12
  Scenario: A shelf whose books all lack a usable year has no oldest book
    # Needs Story 2.4 (skip unusable years) and Story 2.2 (404 when none qualifies)
    Given the bookshelf is empty
    And a book "Untitled Notes" by "Anon" is added with no year
    And a book "Draft" by "Anon" is added with year "1999" as text
    When a client requests GET /books/oldest
    Then the response status is 404
    And the response body is exactly {"error":"No books found"}

  @REQ-F-08 @REQ-F-09 @REQ-F-10 @REQ-F-11
  Scenario: On a mixed shelf the earliest integer year wins and ties go to the lowest id
    # Needs Story 2.1 (smallest year), Story 2.3 (tie-break) and Story 2.4 (skip unusable years)
    Given the bookshelf is empty
    And a book "Modern" by "A" is added with year 2005
    And a book "Older Twin" by "B" is added with year 1980
    And a book "Fractional" by "C" is added with year 1950.5
    And a book "No Year" by "D" is added with no year
    And a book "Younger Twin" by "E" is added with year 1980
    When a client requests GET /books/oldest
    Then the response status is 200
    And the response body has id 2, title "Older Twin" and year 1980
