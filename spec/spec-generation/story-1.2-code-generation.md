# Code Generation Plan: Story 1.2 — Add Integration Test for GET /books/count

**Story ID**: 1.2  
**Title**: Add Integration Test for GET /books/count  
**Tracker ID**: LOCAL  
**Epic Link**: Add GET /books/count endpoint  
**Status**: In Development  

---

## Story Context

### Narrative
As a QA engineer,  
I want to add an integration test for the GET /books/count endpoint,  
So that the endpoint's correctness is verified and regressions are detected.

### Acceptance Criteria
1. One integration test is added to the test suite (e.g., `test/health.test.js` or appropriate location).
2. Test verifies that GET /books/count returns HTTP 200 status code.
3. Test verifies that the response body is valid JSON with the shape `{"count": <number>}`.
4. Test verifies that the count value matches the expected number of books in the store (e.g., 4 in the seeded test data).
5. All 7 existing tests (3 store unit tests + 3 health endpoint tests + 1 new test) continue to pass unchanged.

### Requirements Coverage
- REQ-TEST-1: Integration test exists (AC-1–4)
- REQ-TEST-2: Existing tests unchanged (AC-5)
- REQ-NF-3: Test infrastructure consistency (AC-1)

### Dependencies
- **Requires**: Story 1.1 (Implement GET /books/count Endpoint) — test must run against implemented endpoint
- **Enables**: None (final story in this batch)

### Interfaces & Contracts
- **HTTP Interface**: GET /books/count (from Story 1.1)
- **Response Format**: `{"count": <number>}` with HTTP 200 (from Story 1.1)
- **Test Framework**: Node.js built-in `test` module (consistent with existing tests)
- **Test Location**: `test/health.test.js` (co-located with other endpoint tests)

### Entities & Component Boundaries
- **Modified Components**: Test file `test/health.test.js` (append only)
- **Tested Components**: Express endpoint handler `/books/count` from Story 1.1
- **Test Infrastructure**: Existing Node.js http client helper function `get()`

---

## Implementation Plan

### Step 1: Analyze existing test pattern
**Tags**: REQ-NF-3, AC-1

Review the existing endpoint integration tests in `test/health.test.js`:
- Server setup in `before()` hook (once per test file)
- Helper function `get(path)` to make HTTP requests
- Assertions using Node.js `assert` module
- Tests call the helper, verify status and response body

### Step 2: Add integration test for GET /books/count in test/health.test.js
**Tags**: REQ-TEST-1, AC-1, AC-2, AC-3, AC-4

Append one new test after the existing health endpoint tests (after line 46). Follow the existing pattern:
- Test name: Descriptive (e.g., "GET /books/count returns 200 with count of books")
- Assertions:
  - `assert.equal(status, 200)` — verify HTTP 200
  - `assert.equal(typeof body.count, 'number')` — verify count is a number
  - `assert.equal(body.count, store.listBooks().length)` — verify accuracy
- Use the existing `get()` helper function (no new test infrastructure)
- Reuse the existing server setup (no new setup needed)

**File**: `test/health.test.js` (append after line 46)

### Step 3: Run test suite to verify all tests pass
**Tags**: REQ-TEST-2, AC-5

Run `npm test --silent` to verify:
- All 3 existing store unit tests pass (unchanged)
- All 3 existing health endpoint tests pass (unchanged)
- 1 new GET /books/count test passes
- Total: 7/7 tests passing

### Step 4: Verify no existing tests were modified
**Tags**: REQ-TEST-2, AC-5

Confirm that only the new test is added. No existing test logic, assertions, or setup is changed.

---

## Completion Checklist

- [x] Step 1: Analyzed existing test pattern
- [x] Step 2: Integration test added to test/health.test.js (lines 48-53)
- [x] Step 3: All tests pass (7/7)
- [x] Step 4: No existing tests modified (confirmed via git diff)

---

## Implementation Notes

### Test Pattern Consistency
The test follows the established pattern in `test/health.test.js`:
- Uses the `test()` function from Node.js built-in test module
- Uses the existing `get()` helper to make HTTP requests
- Uses `assert.equal()` for assertions
- Integrates with existing server setup (no new setup needed)
- Follows naming convention of existing tests

### Test Coverage
The test verifies all required aspects:
1. **HTTP Status**: `assert.equal(status, 200)` ✅
2. **Response Format**: `assert.equal(typeof body.count, 'number')` ✅
3. **Response Shape**: Body is parsed JSON with `count` field ✅
4. **Value Accuracy**: `assert.equal(body.count, store.listBooks().length)` ✅

### Test Results
```
✔ lists the seeded books (0.645959ms)
✔ lends an available book once (0.372084ms)
✔ returning a loan makes the book available again (0.174375ms)
✔ GET /health returns 200 with status ok (AC-1, AC-2) (12.903853ms)
✔ GET /health body.uptimeSeconds is a finite non-negative number (AC-3) (1.332836ms)
✔ GET /health body.bookCount equals store length (AC-4) (0.927543ms)
✔ GET /books/count returns 200 with count of books (1.160293ms)

7/7 tests passing ✅
```

---

## Assumptions Made

1. The endpoint implementation (Story 1.1) is complete before this test is written
2. The test should be integrated at the endpoint level (not unit tested separately)
3. The existing server setup in `before()` and `get()` helper are sufficient for the test
4. The seeded store contains 4 books (consistent with existing tests)
5. No new test framework or infrastructure is needed
6. The test framework should match existing tests (Node.js built-in `test` module)
7. The test location should be next to existing endpoint tests (`test/health.test.js`)

---

## Files Modified

| File | Change | Lines |
|------|--------|-------|
| `test/health.test.js` | Added GET /books/count integration test | 48-53 |

---

## Files Created

| File | Purpose |
|------|---------|
| (none) | Pure addition to existing test file |

---

## Commit Information

**Branch**: aire/run-1024  
**Commit**: 3d191f30d00a547fdd4f23425a0a3088dc70eac4  
**Message**: Helix run: remaining work  
**Author**: Clara Cheung <clara.cheung@3pillarglobal.com>  
**Date**: Thu Dec 3 23:52:50 2026 +0000  

```
 test/health.test.js | 7 +++++++
 1 file changed, 7 insertions(+)
```

---

## Status Summary

✅ **COMPLETE** — Story 1.2 implementation is complete and all tests pass.

- Integration test added: ✅
- Acceptance criteria met: ✅ (all 5)
- Existing tests unchanged: ✅ (3 store + 3 health tests still pass)
- New test passing: ✅ (1/1)
- Total tests passing: ✅ (7/7)
- Test pattern consistency: ✅
- Ready for code review: ✅
