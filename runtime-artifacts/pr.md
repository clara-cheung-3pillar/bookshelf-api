Add GET /books/authors endpoint returning distinct sorted authors

## What Changed

This pull request adds a new GET /books/authors endpoint that returns a JSON array of distinct author names from all books in the store, sorted alphabetically. The endpoint follows all existing architectural patterns and does not modify any existing endpoints or tests.

**Files modified**:
- `src/store.js`: Added `getAuthors()` function (+12 lines)
- `src/app.js`: Added GET /books/authors route (+3 lines)  
- `test/books.test.js`: Added 6 comprehensive tests (+50 lines)
- `package.json`: Fixed test script glob pattern to properly discover tests (1 line)

**Total**: 65 lines added, 0 lines removed (excluding test fixes)

## Design Decisions

The implementation is based on 5 key design decisions:

1. **Direct Array Response**: Returns a bare JSON array `["Author A", "Author B", ...]`, not wrapped in an object. This matches the GET /books endpoint pattern and is appropriate for homogeneous data.

2. **Case-Sensitive Deduplication**: Uses JavaScript Set (case-sensitive by default) for deduplication and Array.sort() for alphabetical sorting. All-uppercase, mixed-case, and lowercase variants are treated as distinct. This aligns with JavaScript defaults and existing data validation patterns.

3. **Store Layer Encapsulation**: New `getAuthors()` function is added to src/store.js and exported. The HTTP endpoint calls this function, maintaining separation of concerns. This follows the pattern of every other endpoint (GET /books calls store.listBooks(), etc.).

4. **No Special Error Handling**: Returns HTTP 200 with empty array `[]` for empty store, consistent with GET /books behavior. No validation errors are possible; this is a simple read operation.

5. **Comprehensive Test Coverage**: 6 new tests cover happy path, empty store, duplicate authors, case sensitivity, and HTTP integration. All tests use the existing node:test + assert framework.

## Vertical Slices and Testing

The implementation was broken into 6 vertical slices, each with its own test:

**Slice 1: Store Layer - getAuthors() Function**
- Files: src/store.js
- Test: "getAuthors returns distinct authors sorted alphabetically from seeded books"
- Verifies: Function extracts distinct authors, deduplicates using Set, sorts alphabetically
- Result: ✅ PASS

**Slice 2: HTTP Endpoint - GET /books/authors**
- Files: src/app.js
- Test: "GET /books/authors endpoint returns distinct authors"  
- Verifies: Endpoint exists, calls store function, returns correct response
- Result: ✅ PASS

**Slice 3: Empty Store Scenario**
- Files: None (store function already handles)
- Test: "getAuthors returns empty array when store is empty"
- Verifies: Function gracefully handles empty book store
- Result: ✅ PASS

**Slice 4: Duplicate Authors**
- Files: None (Set deduplication already handles)
- Test: "getAuthors deduplicates when multiple books have the same author"
- Verifies: Multiple books by same author deduplicate to single entry in response
- Result: ✅ PASS

**Slice 5: HTTP Empty Store Response**
- Files: None (endpoint already handles)
- Test: "GET /books/authors returns empty array when store is empty"
- Verifies: Endpoint returns `[]` with HTTP 200 when no books exist
- Result: ✅ PASS

**Slice 6: Integration - Case-Sensitive Behavior**
- Files: None (JavaScript defaults handle)
- Test: "getAuthors and GET /books/authors are case-sensitive"
- Verifies: Case variants ("alice", "Alice", "ALICE") are all distinct and sorted by ASCII order
- Result: ✅ PASS

## Test Results

All 12 tests pass:
- 3 original tests (unchanged)
- 6 new tests (this PR)
- 3 health endpoint tests (unchanged)

**Happy path example**:
```javascript
GET /books/authors
Response: ["Andrew Hunt", "Martin Fowler", "Martin Kleppmann", "Nicole Forsgren"]
Status: 200
```

## What the Reviewer Should Look At First

1. **Response Format** (src/app.js, line 10-12): Verify the endpoint returns a direct array, not wrapped in an object. This is intentional and matches GET /books.

2. **Deduplication Logic** (src/store.js, line 51-62): Verify the Set-based deduplication is case-sensitive (JavaScript default). The Set + Array.from() + sort() pattern is simple and efficient for this use case.

3. **Test Coverage** (test/books.test.js, Slice tests): Review all 6 tests to ensure they comprehensively cover happy path, edge cases (empty store, duplicates), and case sensitivity.

4. **No Regressions**: Verify no existing endpoints were modified. The 3 original tests still pass with identical behavior.

## Existing Patterns Followed

- ✅ Endpoint routing: GET request (read-only), no body needed
- ✅ Data delegation: Calls store layer function, not direct data access
- ✅ Response format: Direct JSON array (consistent with GET /books)
- ✅ HTTP status: 200 for success (implicit, no special codes)
- ✅ Empty data handling: Returns `[]` (consistent with GET /books)
- ✅ Store API: Named function exported from module
- ✅ Test framework: node:test with assert (matches existing tests)
- ✅ Test philosophy: Happy path + edge cases (empty, duplicates, case variants)

## Assumptions

(From earlier design and structure stages)

1. All books have a non-null author field (guaranteed by existing POST validation)
2. Direct array response is correct (not wrapped in object), following GET /books pattern
3. Case-sensitive deduplication is correct (JavaScript Set + sort defaults)
4. getAuthors() belongs in src/store.js to maintain layering
5. Response is HTTP 200 for empty store (no special error codes)
6. Store state is reset with beforeEach() / store.seed() between tests
7. No existing endpoints or tests are modified (as required)
8. The response includes all authors from seeded data: Andrew Hunt, Martin Fowler, Martin Kleppmann, Nicole Forsgren
9. Test script fix (package.json glob pattern) is necessary for npm test to work correctly
10. The node:test framework will continue to discover and run all tests in test/ directory

## Ready for Review

This PR is ready for review. All tests pass, no existing functionality is changed, and the new endpoint integrates seamlessly with the existing codebase.
