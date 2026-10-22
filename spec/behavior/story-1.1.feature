Feature: Read reviews and average rating

  Background:
    Given the bookshelf API is running locally on port 3000 with seeded books

  @AC-1
  Scenario: List reviews for a book with no reviews returns an empty array
    When the client sends GET /books/1/reviews
    Then the response status is 200
    And the response body is an empty JSON array []

  @AC-2
  Scenario: List reviews for a book that has reviews returns all review objects
    Given book 2 has at least one review with borrower "sam", rating 5, comment "Great"
    When the client sends GET /books/2/reviews
    Then the response status is 200
    And the response body is a JSON array containing the review with borrower "sam", rating 5, comment "Great"
    And each review object has fields: id, bookId, borrower, rating, comment, createdAt

  @AC-3
  Scenario: List reviews for a non-existent book returns 404
    When the client sends GET /books/9999/reviews
    Then the response status is 404
    And the response body is { "error": "Book not found" }

  @AC-4
  Scenario: GET /books/:id includes averageRating as null when the book has no reviews
    Given book 3 has no reviews
    When the client sends GET /books/3
    Then the response status is 200
    And the response body includes "averageRating": null
    And all existing fields (id, title, author, year, available) are still present

  @AC-5
  Scenario: GET /books/:id returns averageRating as a 1-decimal-place float when reviews exist
    Given book 4 has reviews with ratings 4 and 5
    When the client sends GET /books/4
    Then the response status is 200
    And the response body includes "averageRating": 4.5

  @AC-5
  Scenario: Average rating rounds to 1 decimal place correctly
    Given book 1 has reviews with ratings 1, 2, and 5
    When the client sends GET /books/1
    Then the response status is 200
    And the response body includes "averageRating": 2.7
