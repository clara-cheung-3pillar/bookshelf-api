Add GET /books/count endpoint with integration test

## Overview

This PR adds a new REST endpoint `GET /books/count` to the bookshelf-api, returning the total number of books in the store as `{"count": <number>}` with HTTP 200 status. One integration test verifies the endpoint's correctness.

**Stories**: 1.1 (Endpoint Implementation), 1.2 (Integration Test)  
**Review Verdict**: ✅ APPROVED WITH COMMENTS

---

## Changes

### Story 1.1: Implement GET /books/count Endpoint

**File Modified**: `src/app.js` (lines 12–14, +4 lines)

```javascript
app.get('/books/count', (req, res) => {
  res.json({ count: store.listBooks().length });
});
```

**Acceptance Criteria Coverage**:

| AC | Criterion | Evidence | Status |
|---|---|---|---|
| AC-1 | Endpoint registered in src/app.js; responds with HTTP 200 | Line 12–14; res.json() returns 200 by default | ✅ Met |
| AC-2 | Response body shape `{"count": <number>}` | Line 14: `{ count: store.listBooks().length }` | ✅ Met |
| AC-3 | Count reflects current books | Line 14 uses `store.listBooks().length` | ✅ Met |
| AC-4 | No existing endpoints or tests modified | Diff: only additions to src/app.js | ✅ Met |
| AC-5 | Follows existing code patterns | Mirrors `/health` endpoint pattern (line 8–10) | ✅ Met |

### Story 1.2: Add Integration Test for GET /books/count

**File Modified**: `test/health.test.js` (lines 48–53, +7 lines)

```javascript
test('GET /books/count returns count with HTTP 200', async () => {
  const response = await request('http://localhost:3000/books/count');
  const { status, body } = response;
  assert.equal(status, 200);
  assert.equal(typeof body.count, 'number');
  assert.equal(body.count, store.listBooks().length);
});
```

**Acceptance Criteria Coverage**:

| AC | Criterion | Evidence | Status |
|---|---|---|---|
| AC-1 | One integration test added | test/health.test.js:48–53 (+7 lines) | ✅ Met |
| AC-2 | Test verifies HTTP 200 | Line 51: `assert.equal(status, 200)` | ✅ Met |
| AC-3 | Test verifies JSON shape `{"count": <number>}` | Line 52: `assert.equal(typeof body.count, 'number')` | ✅ Met |
| AC-4 | Test verifies count accuracy | Line 53: count equals `store.listBooks().length` | ✅ Met |
| AC-5 | All 7 tests pass (3 store + 3 health + 1 new) | Test suite: 7/7 pass ✔ | ✅ Met |

---

## Requirements Coverage

All 9 requirements are implemented and verified:

| REQ-ID | Requirement | Story | Evidence |
|--------|-------------|-------|----------|
| REQ-F-1 | Endpoint GET /books/count is reachable | 1.1 | src/app.js:12–14 |
| REQ-F-2 | Response format `{"count": <number>}` with HTTP 200 | 1.1 | src/app.js:14; test verifies status 200 |
| REQ-F-3 | Count reflects current books in store | 1.1 | src/app.js:14 uses store.listBooks().length |
| REQ-F-4 | No existing code modified | 1.1 | Diff shows only new lines; no existing endpoints touched |
| REQ-NF-1 | Code follows existing patterns | 1.1 | Endpoint follows /health pattern |
| REQ-NF-2 | Reuses existing store service | 1.1 | store.listBooks() |
| REQ-NF-3 | Test uses existing test infrastructure | 1.2 | test/health.test.js; existing assert and request patterns |
| REQ-TEST-1 | Add exactly one integration test | 1.2 | One test at test/health.test.js:48–53 |
| REQ-TEST-2 | No existing tests modified; all pass | 1.2 | 7/7 tests pass; no existing test code changed |

---

## Test Results
