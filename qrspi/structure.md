# Structure: GET /books/authors Endpoint

## Overview

This document outlines the implementation of the GET /books/authors endpoint using vertical slices. Each slice represents a complete, end-to-end working path from current state to end state. All slices can be developed and tested independently.

**Goal**: Add GET /books/authors endpoint returning distinct author names sorted alphabetically as a JSON array. Do not change existing endpoints or tests.

---

## Slice 1: Store Layer - getAuthors() Function

**What this slice does**: Adds the core data retrieval and processing logic to the store layer. This is the foundation for the endpoint.

### New/Changed Signatures

```typescript
// In src/store.js, add to exports:
function getAuthors(): string[]
// Returns: Array of distinct author names from all books, sorted alphabetically (case-sensitive)
// Example: ["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]
// Empty store: []
```

### Implementation Path

1. Add `getAuthors()` function in src/store.js:
   - Iterate over all books in the Map
   - Extract author field from each book
   - Use Set to deduplicate (case-sensitive)
   - Convert Set to Array
   - Sort alphabetically using default JavaScript sort (case-sensitive)
   - Return the sorted array

2. Export `getAuthors` in module.exports

### Test for This Slice

**Test file**: test/books.test.js (add new test)

**Test name**: "getAuthors returns distinct authors sorted alphabetically from seeded books"

```
Given: Store is seeded with 4 books (Martin Kleppmann, Andrew Hunt, Martin Fowler, Nicole Forsgren)
When: store.getAuthors() is called
Then: Returns ["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]
      (distinct: all 4 appear once; sorted: alphabetically by first letter)
```

**Proof**: Function is callable, returns array of strings in alphabetical order, deduplication works (verify with 4 distinct authors in seeded data).

---

## Slice 2: Empty Store Scenario

**What this slice does**: Verifies the getAuthors() function correctly handles the case where no books exist.

### New/Changed Signatures

```typescript
// No new signatures; same getAuthors() function from Slice 1
// Behavior when store is empty: returns []
```

### Implementation Path

No code changes needed from Slice 1. The getAuthors() function already handles empty store because:
- Iterating over empty Map produces no authors
- Converting empty Set to Array produces []
- Sorting empty array returns []

### Test for This Slice

**Test file**: test/books.test.js (add new test)

**Test name**: "getAuthors returns empty array when store is empty"

```
Given: Store has no books (after seed, all books deleted; or fresh store)
When: store.getAuthors() is called
Then: Returns []
```

**Proof**: Test manually clears the books or starts with no seeded data, then verifies getAuthors() returns [].

---

## Slice 3: Duplicate Authors Scenario

**What this slice does**: Verifies deduplication works when multiple books share the same author.

### New/Changed Signatures

```typescript
// No new signatures; same getAuthors() function from Slice 1
// Behavior with duplicates: each author appears only once
```

### Implementation Path

No code changes needed from Slice 1. The getAuthors() function already deduplicates using Set.

### Test for This Slice

**Test file**: test/books.test.js (add new test)

**Test name**: "getAuthors deduplicates when multiple books have the same author"

```
Given: Store has seeded books + user adds another book by "Martin Fowler"
When: store.getAuthors() is called
Then: Returns ["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]
      (Martin Fowler appears only once, even though 2 books have this author)
```

**Proof**: Test adds a duplicate author, then verifies the array length is still 4, and Martin Fowler still appears once. Can verify by checking set(result).size === result.length to confirm no duplicates.

---

## Slice 4: HTTP Endpoint - GET /books/authors

**What this slice does**: Adds the HTTP endpoint that calls the store function and returns the response.

### New/Changed Signatures

```typescript
// In src/app.js, add to Express app:
app.get('/books/authors', (req, res) => {
  res.json(store.getAuthors());
});

// HTTP: GET /books/authors
// Status: 200 (implicit for successful response)
// Response body: JSON array of strings
// Example: ["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]
```

### Implementation Path

1. Add new route handler in src/app.js after existing GET/POST endpoints
2. Call store.getAuthors()
3. Return result via res.json()
4. No validation or error handling needed (follows GET /books pattern)

### Test for This Slice

**Test file**: test/books.test.js (add new test)

**Test name**: "GET /books/authors returns distinct authors from HTTP endpoint"

```
Given: HTTP server is running with seeded books
When: GET request is made to /books/authors
Then: Response status is 200
      Response body is JSON array: ["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]
      Response Content-Type is application/json
```

**Proof**: Make HTTP request, verify status code, parse JSON, check array content and order.

---

## Slice 5: HTTP Endpoint - Empty Store Response

**What this slice does**: Verifies the HTTP endpoint correctly returns empty array when store is empty.

### New/Changed Signatures

```typescript
// No new signatures; same endpoint from Slice 4
// Behavior when store is empty: returns JSON []
```

### Implementation Path

No code changes needed from Slice 4. The endpoint already handles empty store because store.getAuthors() returns [].

### Test for This Slice

**Test file**: test/books.test.js (add new test)

**Test name**: "GET /books/authors returns empty array when store is empty"

```
Given: HTTP server is running with no books in store
When: GET request is made to /books/authors
Then: Response status is 200
      Response body is JSON: []
```

**Proof**: Test manually clears the store (or skips seeding), makes HTTP request, verifies status 200 and body is empty array.

---

## Slice 6: Integration - Case-Sensitive Deduplication and Sorting

**What this slice does**: End-to-end test verifying case-sensitive behavior throughout the stack.

### New/Changed Signatures

```typescript
// No new signatures; same as previous slices
// Behavior: deduplication and sorting are case-sensitive
```

### Implementation Path

No code changes needed. The getAuthors() function already uses JavaScript's default case-sensitive Set and Array.sort().

### Test for This Slice

**Test file**: test/books.test.js (add new test)

**Test name**: "getAuthors and GET /books/authors are case-sensitive"

```
Given: User adds books with authors: "alice", "Alice", "ALICE"
When: store.getAuthors() is called and GET /books/authors is requested
Then: Returns ["ALICE", "Alice", "alice"]
      (each variant is treated as distinct; sorted by ASCII order: uppercase before lowercase)
```

**Proof**: Test adds three books with case-variant author names, verifies all three appear in response, and are sorted in case-sensitive order.

---

## Implementation Order

The slices should be implemented in this order:

1. **Slice 1** (Store function) - Write getAuthors() in src/store.js
2. **Slice 4** (HTTP endpoint) - Add app.get('/books/authors', ...) in src/app.js
3. **Slices 2, 3, 5, 6** (Tests) - Add comprehensive tests in test/books.test.js

Rationale: Store layer must exist before endpoint. Endpoint must exist before HTTP tests. Unit tests for store (Slices 2, 3) can run in parallel with HTTP endpoint tests (Slices 5, 6).

---

## Files Changed

| File | Change | Lines Affected |
|------|--------|-----------------|
| src/store.js | Add getAuthors() function and export | +12 lines (~line 51-62) |
| src/app.js | Add GET /books/authors route | +3 lines (~line 10-12, before existing endpoints) |
| test/books.test.js | Add 6 new tests | +50 lines (~line 22-71) |

---

## Testing Strategy

All tests use the Node.js built-in test framework (node:test) and assert module, following existing pattern in test/books.test.js.

Each test:
- Calls `beforeEach()` to seed store
- Either calls store function directly (Slices 1-3, 6) or makes HTTP request (Slices 4-5)
- Asserts the response matches expected behavior
- Does not modify or delete existing tests

**Total test coverage**:
- Slice 1: 1 test (happy path with seeded data)
- Slice 2: 1 test (empty store)
- Slice 3: 1 test (duplicate authors)
- Slice 4: 1 test (HTTP happy path)
- Slice 5: 1 test (HTTP empty store)
- Slice 6: 1 test (case sensitivity)
- **Total: 6 new tests**

---

## Assumptions

1. **Data model**: All books always have a non-null, non-undefined author field (required by existing validation)
2. **Store function placement**: getAuthors() is added to src/store.js and exported, following the pattern of listBooks(), getBook(), etc.
3. **Route placement**: GET /books/authors is added to src/app.js before or after existing routes; placement does not affect functionality
4. **Response format**: Direct JSON array (not wrapped in object), following GET /books pattern
5. **Sorting**: Case-sensitive alphabetical sort using JavaScript's default String.prototype.sort()
6. **Empty store**: Returns `[]` with HTTP 200, following GET /books pattern
7. **HTTP method**: GET is correct (read-only operation)
8. **No existing changes**: No modifications to existing endpoints, store functions, or tests
9. **Test framework**: All new tests use node:test and assert, matching existing test file
10. **Status code**: HTTP 200 implicit for successful response (no special status codes)
