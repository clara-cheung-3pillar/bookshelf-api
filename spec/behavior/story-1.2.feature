Feature: Submit a review

  Background:
    Given the bookshelf API is running locally on port 3000 with seeded books
    And "sam" has borrowed book 1 and the loan has been returned

  @AC-1
  Scenario: Borrower with a completed loan submits a valid review
    When "sam" sends POST /books/1/reviews with body { "borrower": "sam", "rating": 5, "comment": "Excellent" }
    Then the response status is 201
    And the response body contains: id, bookId, borrower "sam", rating 5, comment "Excellent", createdAt
    And bookId in the response is 1

  @AC-1
  Scenario: Borrower submits a valid review without a comment (comment is optional)
    When "sam" sends POST /books/1/reviews with body { "borrower": "sam", "rating": 3 }
    Then the response status is 201
    And the response body contains rating 3 and comment null

  @AC-2
  Scenario: Missing borrower returns 400
    When a client sends POST /books/1/reviews with body { "rating": 4 }
    Then the response status is 400
    And the response body has an "error" field

  @AC-2
  Scenario: Missing rating returns 400
    When "sam" sends POST /books/1/reviews with body { "borrower": "sam" }
    Then the response status is 400
    And the response body has an "error" field

  @AC-2
  Scenario: Rating below 1 returns 400
    When "sam" sends POST /books/1/reviews with body { "borrower": "sam", "rating": 0 }
    Then the response status is 400
    And the response body has an "error" field

  @AC-2
  Scenario: Rating above 5 returns 400
    When "sam" sends POST /books/1/reviews with body { "borrower": "sam", "rating": 6 }
    Then the response status is 400
    And the response body has an "error" field

  @AC-2
  Scenario: Non-integer rating returns 400
    When "sam" sends POST /books/1/reviews with body { "borrower": "sam", "rating": 3.5 }
    Then the response status is 400
    And the response body has an "error" field

  @AC-3
  Scenario: Book not found returns 404
    When "sam" sends POST /books/9999/reviews with body { "borrower": "sam", "rating": 4 }
    Then the response status is 404
    And the response body is { "error": "Book not found" }

  @AC-4
  Scenario: Borrower who has not returned the book gets 403
    Given "alex" has borrowed book 2 but has NOT returned it
    When "alex" sends POST /books/2/reviews with body { "borrower": "alex", "rating": 4 }
    Then the response status is 403
    And the response body has an "error" field containing "not returned" or similar

  @AC-4
  Scenario: Borrower who has never borrowed the book gets 403
    When "stranger" sends POST /books/1/reviews with body { "borrower": "stranger", "rating": 4 }
    Then the response status is 403
    And the response body has an "error" field

  @AC-5
  Scenario: Borrower who already reviewed the book gets 409
    Given "sam" has already submitted a review for book 1
    When "sam" sends POST /books/1/reviews again with body { "borrower": "sam", "rating": 2 }
    Then the response status is 409
    And the response body has an "error" field containing "already reviewed" or similar
