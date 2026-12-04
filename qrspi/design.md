# Design: GET /books/authors Endpoint

## Current State

**Codebase Structure**:
- Express.js REST API with 5 endpoints: GET /books, GET /books/:id, POST /books, POST /books/:id/loans, POST /loans/:id/return
- In-memory Map-based store (src/store.js) with 4 seeded books
- Node.js built-in test framework (node:test + assert) for HTTP integration and unit tests
- Existing endpoints consistently delegate data operations to store layer functions

**Data Model**:
- Books always have required fields: id, title, author (required), year, available
- POST /books validation enforces both title and author as required
- Seeded authors: 'Martin Kleppmann', 'Andrew Hunt', 'Martin Fowler', 'Nicole Forsgren' (all distinct)

**Response Patterns**:
- GET /books returns direct array: `[{id, title, author, year, available}, ...]`
- GET /health returns wrapped object with heterogeneous fields: `{status, uptimeSeconds, bookCount}`
- Endpoints return HTTP 200 for success, 400 for validation errors, 404 for not found
- Empty data sets return empty arrays (e.g., GET /books when store is empty returns `[]`)

---

## Desired End State

**New Endpoint**: GET /books/authors
- Returns JSON array of distinct author names, sorted alphabetically, case-sensitive: `["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]`
- Returns `[]` when store is empty
- HTTP 200 status (implicit success)
- Deduplication is automatic even if multiple books share the same author

**Store Layer Addition**:
- New exported function `getAuthors()` in src/store.js
- Encapsulates deduplication and sorting logic
- Called by the endpoint, maintaining separation of concerns

**Test Coverage**:
- Happy path: returns distinct sorted authors from seeded data
- Empty store scenario: returns `[]`
- Duplicate handling: test adds multiple books by same author, verifies author appears once
- Case sensitivity: verifies case-sensitive deduplication (optional but recommended for robustness)

---

## Design Decisions

### 1. Direct Array Response (not wrapped object)

**Decision**: Response is a bare JSON array, not `{authors: [...]}`

**Reason**: 
- Consistency with GET /books endpoint (line 8-10, app.js), which returns a direct array structure
- The /health endpoint uses a wrapped object only because it contains heterogeneous fields (status string, uptimeSeconds number, bookCount number)
- Authors endpoint is homogeneous (all strings), matching the pattern for direct arrays
- Principle of consistency: similar data shapes use similar response formats

### 2. Case-Sensitive Deduplication and Sorting

**Decision**: Use JavaScript Set (case-sensitive) and Array.sort() (case-sensitive by default)

**Reason**:
- JavaScript Set equality is case-sensitive: `new Set(['Martin', 'martin']).size === 2`
- Array.sort() is case-sensitive by default; uppercase sorts before lowercase
- Seeded data uses consistent capitalization (proper names with initial caps)
- POST validation accepts author strings without normalization, so we preserve what was stored
- No requirement in the goal for case-insensitive handling; case-sensitive is simpler and matches JavaScript defaults

### 3. New Store Function (getAuthors)

**Decision**: Add `getAuthors()` to src/store.js, exported and called from endpoint

**Reason**:
- Every endpoint delegates data operations to store layer (see app.js: GET /books calls store.listBooks(), GET /books/:id calls store.getBook())
- Store layer abstracts the internal data structure (Map); endpoints must not access it directly
- Layering principle: business logic (deduplication, sorting) belongs in the data layer, not the HTTP handler
- Maintainability: future migration to a database will only require changing store.js, not app.js

### 4. No New Validation or Error Handling

**Decision**: Endpoint returns 200 with `[]` for empty store; no special error responses

**Reason**:
- Consistent with GET /books, which returns `[]` and HTTP 200 regardless of store state
- No validation is needed; getAuthors() will always succeed
- Empty result is a valid response (not an error condition)

### 5. Test Coverage Includes Edge Cases

**Decision**: Tests will cover happy path, empty store, duplicates, and case sensitivity

**Reason**:
- Existing test philosophy (books.test.js) includes both happy path and error scenarios
- The requirement to "not change existing endpoints or tests" implies comprehensive coverage for the new endpoint
- Deduplication is a core requirement; must be tested
- Case sensitivity aligns with implementation details that could regress if the code changes

---

## Existing Patterns Followed

| Pattern | Implementation |
|---------|-----------------|
| **Endpoint routing** | GET request (read-only), no body needed |
| **Data delegation** | Calls store layer function, not direct data access |
| **Response format** | Direct JSON array (consistent with GET /books) |
| **HTTP status** | 200 for success (implicit, no special status codes) |
| **Empty data handling** | Returns empty array `[]` (consistent with GET /books) |
| **Store API design** | Named function (e.g., getAuthors), exported from module |
| **Test framework** | node:test with assert (matches books.test.js and health.test.js) |
| **Test philosophy** | Happy path + edge cases (empty, duplicates) |

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Performance with large datasets** | If thousands of books exist, deduplicating and sorting in-memory could be slow | Low risk for demo app. If performance becomes an issue, query database directly instead of loading all books. |
| **Case sensitivity surprise** | Users may expect "martin" and "Martin" to deduplicate to one author | Well-documented. Edge case test covers it. Data validation should enforce capitalization conventions if needed (outside scope). |
| **Breaking change if endpoint already exists** | Conflict with existing code | Reviewed: no /books/authors endpoint currently exists (5 endpoints only: /books, /books/:id, /books/:id/loans, /loans/:id/return, /health). |
| **Test isolation** | New tests might interfere with existing tests if store state is shared | Use beforeEach to reset store state (existing pattern in books.test.js line 2: `beforeEach(() => store.seed())`). |
| **Missing export** | Forgetting to export getAuthors() from store.js | Add to module.exports at line 52 during implementation. |

---

## Implementation Checklist

- [ ] Add `getAuthors()` function to src/store.js (lines 26-28 ideal location, after listBooks)
- [ ] Export getAuthors from store.js module.exports
- [ ] Add GET /books/authors endpoint to src/app.js (after GET /books/:id, before POST /books)
- [ ] Add test file or test cases for new endpoint (happy path, empty store, duplicates, case sensitivity)
- [ ] Verify no existing endpoints or tests are modified
- [ ] Run full test suite to ensure no regressions
