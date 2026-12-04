# Integration Test Steps: Story 1.1 — GET /books/count Endpoint

## Test Case: TC-INT-01
**Scenario**: Endpoint GET /books/count returns HTTP 200  
**Acceptance Criterion**: AC-1

### Test Steps
1. Start the bookshelf-api service
2. Send a GET request to `/books/count`
3. Capture the HTTP response status code
4. **Verify**: Status code is 200
5. **Result**: PASS if status = 200; FAIL otherwise

### Test Data
- Endpoint URL: `http://localhost:3000/books/count` (or configured base URL)
- HTTP Method: GET
- Request Body: (none)
- Seeded Store: 4 books

### Expected Result
- HTTP Status: 200 OK
- Response Time: < 1 second (no explicit SLA, but should be immediate)

---

## Test Case: TC-INT-02
**Scenario**: Response body is valid JSON with numeric "count" field  
**Acceptance Criterion**: AC-2

### Test Steps
1. Send a GET request to `/books/count`
2. Capture the response body
3. **Verify**: Response is valid JSON (parseable)
4. **Verify**: Response contains a top-level "count" field
5. **Verify**: The "count" field is a number (not string, object, or null)
6. **Verify**: Response shape matches `{"count": <number>}`
7. **Result**: PASS if all verifications pass; FAIL if any fails

### Test Data
- Expected Response Body: `{"count": 4}`
- Seeded Store: 4 books

### Expected Result
- Content-Type: application/json
- Body Structure: `{"count": 4}`
- Field Type: `count` is number (not string "4")

---

## Test Case: TC-INT-03
**Scenario**: Count value matches actual store length  
**Acceptance Criterion**: AC-3

### Test Steps
1. Query the BookStore directly to get the total number of books
2. Send a GET request to `/books/count`
3. Extract the "count" value from the response body
4. **Verify**: Response count equals BookStore's actual book count
5. **Verify**: Count = 4 (matches seeded test data)
6. **Result**: PASS if counts match; FAIL if they differ

### Test Data
- Seeded Store: 4 books (IDs: 1, 2, 3, 4)
- Expected Count: 4

### Expected Result
- Endpoint returns: `{"count": 4}`
- Actual Store Length: 4
- Match: ✅ Yes

---

## Code Review Checks (Non-Executable)

### Test Case: TC-CODE-01
**Scenario**: No existing endpoints, routes, or tests are modified  
**Acceptance Criterion**: AC-4

### Verification Steps (Manual/Diff Review)
1. Compare original `src/app.js` with new version
   - Verify: Only the new GET /books/count route is added
   - Verify: No changes to GET /health, GET /books, or POST /books routes
   - Verify: No changes to middleware or error handling
2. Compare original test files with new versions
   - Verify: No lines are removed or modified in existing tests
   - Verify: Only one new test is added for GET /books/count
   - Verify: All original test names and assertions are unchanged
3. **Result**: PASS if no existing code is modified; FAIL if any existing endpoint or test is changed

### Expected Result
- Diff: `src/app.js` shows +3 lines (new route handler)
- Diff: `test/health.test.js` shows +6 lines (new test case, no modifications to existing tests)
- Status: ✅ No existing code modified

---

### Test Case: TC-CODE-02
**Scenario**: Handler and route patterns match existing endpoints  
**Acceptance Criterion**: AC-5

### Verification Steps (Code Review)
1. Examine GET /health endpoint handler in `src/app.js`
   - Note: Function signature, middleware usage, response format
2. Examine new GET /books/count endpoint handler in `src/app.js`
   - **Verify**: Handler function signature is similar (request, response parameters)
   - **Verify**: Response is a JSON object (uses `res.json(...)` or `res.send(...)`)
   - **Verify**: HTTP status is set explicitly or defaults to 200
3. Examine route registration for GET /health
   - Note: `app.get('/health', handler)` pattern
4. Examine route registration for GET /books/count
   - **Verify**: Route registration uses same pattern: `app.get('/books/count', handler)`
5. **Result**: PASS if patterns match; FAIL if patterns diverge significantly

### Expected Result
- Handler Pattern: Matches GET /health (function signature, response format)
- Route Registration: Matches existing route patterns in Express
- Code Style: Consistent with existing codebase (indentation, naming, structure)
- Status: ✅ Follows existing patterns

---

## Execution Summary
- **Total Integration Test Cases**: 3 (TC-INT-01, TC-INT-02, TC-INT-03)
- **Total Code Review Cases**: 2 (TC-CODE-01, TC-CODE-02)
- **Total Test Cases**: 5
- **Automated via npm test**: 3 (integration tests only)
- **Manual/Review-Based**: 2 (code review checks)
- **Coverage**: All 5 ACs are verified
- **Pass Criteria**: All 5 test cases pass, all 7 tests in suite pass, no regressions
