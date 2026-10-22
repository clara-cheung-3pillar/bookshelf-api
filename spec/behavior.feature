@REQ-F-02 @REQ-F-04
Feature: Combined title-and-year search returns a consistent result set

  # Cycle-level cross-unit journey: a search term that is simultaneously a 4-digit year
  # AND a substring appearing in a title or author. This tests the union behaviour across
  # the text-search rule (Story 1.1) and the year-search rule (Story 1.2).
  #
  # ⚠️  This scenario is NOT a copy of any per-story AC — it targets the integration seam
  # between the two units. Per-story scenarios live in spec/behavior/story-<N.M>.feature.

  Background:
    Given the bookshelf contains at least the four seeded books:
      | title                                    | author             | year |
      | Designing Data-Intensive Applications    | Martin Kleppmann   | 2017 |
      | The Pragmatic Programmer                 | Andrew Hunt        | 1999 |
      | Refactoring                              | Martin Fowler      | 1999 |
      | Accelerate                               | Nicole Forsgren    | 2018 |

  Scenario: A 4-digit query that is also a substring of a title returns the union of year and text matches
    Given a book titled "Design Patterns 1999 Edition" by "Gang of Four" with year 2000 exists in the catalogue
    When I send GET /books?q=1999
    Then the response status is 200
    And the response body includes "The Pragmatic Programmer" (year matches 1999)
    And the response body includes "Refactoring" (year matches 1999)
    And the response body includes "Design Patterns 1999 Edition" (title contains "1999")
    And the response body does NOT include "Designing Data-Intensive Applications" (year 2017, title does not contain "1999")

  Scenario: A non-4-digit query that looks numeric is treated as a text-only search and never triggers year matching
    When I send GET /books?q=99
    Then the response status is 200
    And the response body is an empty JSON array (no book title, author, or year matches "99")
