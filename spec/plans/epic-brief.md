# Epic Brief: Add GET /books/count Endpoint

## Overview
Add a new `GET /books/count` endpoint to the bookshelf-api that returns the total count of books in the store.

## Goal
Provide a lightweight endpoint to query the number of books available in the store.

## Acceptance Criteria
1. Endpoint `GET /books/count` exists
2. Returns HTTP 200 status code
3. Response body is valid JSON with shape `{"count": <number>}`
4. The count value reflects the current number of books in the store
5. No existing endpoints or tests are modified

## Scope
- Add endpoint to `src/app.js`
- Add one integration test
- No changes to existing functionality

## Implementation Notes
- Reuse existing `store.listBooks()` function to get the count
- Follow existing code patterns in the application
- Test pattern matches existing health endpoint test

## Effort Estimate
Small - single endpoint addition with one test

## Dependencies
None - this feature is independent and can be completed immediately.
