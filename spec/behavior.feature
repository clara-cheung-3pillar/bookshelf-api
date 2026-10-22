@REQ-F-01 @REQ-F-02 @REQ-F-04
Feature: End-to-end borrow-return-review lifecycle

  # Cross-story journey: a borrower borrows a book, returns it, submits a review,
  # and the team can see the review and the updated average rating.
  # This scenario spans both Story 1.1 (read side) and Story 1.2 (write side).

  Background:
    Given the bookshelf API is running with seeded books
    And book with id 1 ("Designing Data-Intensive Applications") has no reviews

  @REQ-F-04
  Scenario: Book with no reviews shows null average rating
    When a client requests GET /books/1
    Then the response status is 200
    And the response body includes "averageRating": null

  @REQ-F-01 @REQ-F-02
  Scenario: Borrower returns a book and submits a review visible to the team
    Given "sam" has borrowed book 1
    And "sam" has returned the loan for book 1
    When "sam" submits a review for book 1 with rating 4 and comment "Great read"
    Then the review is created with status 201
    And GET /books/1/reviews returns a list containing sam's review with rating 4
    And GET /books/1 shows "averageRating": 4.0

  @REQ-F-01 @REQ-F-04
  Scenario: Multiple reviews produce a correct average rating
    Given "sam" has borrowed and returned book 2
    And "alex" has borrowed and returned book 2
    When "sam" submits a review for book 2 with rating 5 and no comment
    And "alex" submits a review for book 2 with rating 3 and no comment
    Then GET /books/2 shows "averageRating": 4.0
