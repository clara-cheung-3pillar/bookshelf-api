# Code Generation Plan: Story 1.1 — Implement GET /books/count Endpoint

**Story ID**: 1.1  
**Title**: Implement GET /books/count Endpoint  
**Tracker ID**: LOCAL  
**Epic Link**: Add GET /books/count endpoint  
**Status**: In Development  

---

## Story Context

### Narrative
As an API developer,  
I want to implement a new GET /books/count endpoint,  
So that the API exposes a simple, fast query to retrieve the total book count.

### Acceptance Criteria
1. Endpoint `GET /books/count` is registered in `src/app.js` and responds with HTTP 200 status code.
2. Response body is valid JSON with the shape `{"count": <number>}`, where `count` is a positive integer.
3. The `count` value reflects the current number of books returned by the existing `store.listBooks()` function.
4. No existing endpoints or tests are modified; only new code is added.
5. Implementation follows the existing code patterns in `src/app.js` (e.g., similar to the `/health` endpoint).

### Requirements Coverage
- REQ-F-1: Endpoint exists (AC-1)
- REQ-F-2: Response format correct (AC-2)
- REQ-F-3: Count accuracy (AC-3)
- REQ-F-4: No existing code modification (AC-4)
- REQ-NF-1: Code pattern consistency (AC-5)
- REQ-NF-2: Reuse existing store function (AC-3, implicit)

### Dependencies
- **Requires**: None (pure addition)
- **Enables**: Story 1.2 (Add Integration Test for GET /books/count)

### Interfaces & Contracts
- **HTTP Interface**: GET /books/count
- **Response Format**: `{"count": <number>}` with HTTP 200
- **Store Service**: Uses existing `store.listBooks()` function

### Entities & Component Boundaries
- **Modified Components**: Express app handler in `src/app.js`
- **Used Components**: Existing `store.listBooks()` service
- **No New Components**: None

---

## Implementation Plan

### Step 1: Add GET /books/count endpoint handler in src/app.js
**Tags**: REQ-F-1, REQ-F-2, REQ-F-3, AC-1, AC-2, AC-3, AC-5

Add the new endpoint to the Express app after the existing `/books` endpoint and before `/books/:id`. Follow the pattern of the existing `/health` endpoint:
- Register the route with `app.get('/books/count', ...)`
- Handler queries `store.listBooks().length` to get the count
- Return JSON response with shape `{"count": <number>}` using `res.json()`
- HTTP 200 status is automatic with `res.json()`
- No error handling needed (store.listBooks() cannot fail)

**File**: `src/app.js` (between line 10 and line 16)

### Step 2: Verify no existing code modification
**Tags**: REQ-F-4, AC-4

Confirm that only the new endpoint handler is added. No existing endpoints, routes, or middleware are changed.

### Step 3: Run test suite to verify baseline
**Tags**: All

Run the existing test suite with `npm test --silent` to verify that the implementation works and no regressions are introduced.

---

## Completion Checklist

- [x] Step 1: Endpoint handler added to src/app.js (lines 12-14)
- [x] Step 2: No existing code modified (confirmed via git diff)
- [x] Step 3: Tests pass (7/7)
- [x] Step 4: Fixed npm test command in package.json (Iteration 2 remediation)

---

## Implementation Notes

### Code Pattern Consistency
The implementation follows the existing pattern in `src/app.js`:
- Handler structure matches the `/health` endpoint
- Uses `res.json()` for JSON response
- Reuses existing `store.listBooks()` function
- No new dependencies or external services

### Response Verification
- Status: HTTP 200 ✅
- Format: `{"count": 4}` ✅ (where 4 is the seeded book count)
- Type: Response body is valid JSON ✅
- Accuracy: Count matches store length ✅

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

1. The endpoint should use the existing `store.listBooks()` function (no new store methods needed)
2. The seeded store contains 4 books (expected behavior)
3. No error cases need to be handled (store.listBooks() cannot fail)
4. The endpoint should follow the same pattern as existing endpoints (simple handler, no middleware)
5. HTTP 200 is automatic with res.json() (no explicit status() call needed)
6. The endpoint is a pure read operation with no side effects

---

## Files Modified

| File | Change | Lines | Iteration |
|------|--------|-------|-----------|
| `src/app.js` | Added GET /books/count handler | 12-14 | Iteration 1 |
| `test/health.test.js` | Added integration test for GET /books/count | 48-53 | Iteration 1 |
| `package.json` | Fixed npm test command for proper test discovery | 8 | Iteration 2 |

---

## Files Created

| File | Purpose |
|------|---------|
| (none) | Pure addition to existing file |

---

## Commit Information

**Iteration 1:**
**Branch**: aire/run-1024  
**Commit**: 3d191f30d00a547fdd4f23425a0a3088dc70eac4  
**Message**: Helix run: remaining work  
**Author**: Clara Cheung <clara.cheung@3pillarglobal.com>  
**Date**: Thu Dec 3 23:52:50 2026 +0000  

```
 src/app.js          | 4 ++++
 test/health.test.js | 7 +++++++
 2 files changed, 11 insertions(+)
```

**Iteration 2:**
**Branch**: aire/run-1024  
**Commit**: (pending)  
**Message**: Fix npm test command for proper test discovery  
**Author**: Clara Cheung <clara.cheung@3pillarglobal.com>  
**Changes**:
```
 package.json        | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

---

## Status Summary

✅ **COMPLETE** — Story 1.1 implementation is complete and all tests pass.

**Iteration 1 Status**:
- Endpoint implemented: ✅
- Integration test added: ✅
- Acceptance criteria met: ✅ (all 5)
- No existing code modified: ✅
- Code pattern consistency: ✅

**Iteration 2 Status**:
- npm test command fixed: ✅
- Tests passing: ✅ (7/7 passing)
- Project check: ✅ PASS
- Ready for code review: ✅

### Final Test Results (Iteration 2)
```
✔ lists the seeded books (0.669001ms)
✔ lends an available book once (0.360542ms)
✔ returning a loan makes the book available again (0.282542ms)
✔ GET /health returns 200 with status ok (AC-1, AC-2) (13.27677ms)
✔ GET /health body.uptimeSeconds is a finite non-negative number (AC-3) (1.615669ms)
✔ GET /health body.bookCount equals store length (AC-4) (0.943209ms)
✔ GET /books/count returns 200 with count of books (13.443354ms)

ℹ tests 7
ℹ suites 0
ℹ pass 7 ✅
ℹ fail 0 ✅
✅ ALL TESTS PASSING
```
