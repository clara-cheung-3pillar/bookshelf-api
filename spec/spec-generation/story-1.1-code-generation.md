# Code Generation Plan: Story 1.1

**Story ID**: 1.1  
**Title**: Add GET /health Endpoint  
**Tracker ID**: LOCAL  
**Epic Link**: none  

## Acceptance Criteria Summary

| AC ID | Requirement | Status |
|-------|------------|--------|
| AC-1 | Endpoint `GET /health` registered in Express app | ✅ MET |
| AC-2 | Returns HTTP status 200 OK | ✅ MET |
| AC-3 | Response body is `{"status": "ok"}` | ✅ MET |
| AC-4 | No authentication required (publicly accessible) | ✅ MET |
| AC-5 | At least one unit test verifies HTTP 200 and correct JSON body | ✅ MET |

## Coverage of Requirements

| REQ ID | Requirement | Covered By |
|--------|------------|-----------|
| REQ-F-001 | GET /health endpoint | Step 1 (endpoint registration) |
| REQ-F-002 | HTTP 200 response | Step 1 (response status) |
| REQ-F-003 | JSON response body `{"status": "ok"}` | Step 1 (response body) |
| REQ-F-004 | No authentication required | Step 1 (no auth middleware) |
| REQ-NF-001 | No new dependencies | Step 2 (use existing express, node:test) |
| REQ-NF-002 | No breaking changes to existing routes | Step 2 (verify existing tests pass) |
| REQ-NF-003 | Test coverage (HTTP 200 + JSON body) | Step 2 (test implementation) |

## Implementation Plan

### Step 1: Add GET /health endpoint in src/app.js
**Files to modify**: `src/app.js`  
**Covers**: REQ-F-001, REQ-F-002, REQ-F-003, REQ-F-004; AC-1, AC-2, AC-3, AC-4

**Action**:
- Register a new GET route at `/health`
- Return HTTP 200 (default for `res.json()`)
- Return JSON body `{"status": "ok"}`
- Place no authentication middleware on this route
- Keep existing routes unchanged

**Implementation**: Add route handler after line 8 and before closing the createApp function:
```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
```

### Step 2: Add unit test in test/health.test.js
**Files to create**: `test/health.test.js`  
**Covers**: REQ-NF-001, REQ-NF-002, REQ-NF-003; AC-5

**Action**:
- Create a test file following the repository's existing style (node:test + node:http)
- Write one test that:
  - Makes an HTTP GET request to `/health`
  - Verifies response status is 200
  - Verifies response body is `{"status": "ok"}`
- Use the same before/after server lifecycle as existing tests

**Implementation**: Write a test using node:test assertions.

### Step 3: Run project check
**Command**: `npm test --silent`  
**Covers**: REQ-NF-002, AC-5

**Action**:
- Run the test suite to verify:
  - New health test passes
  - Existing tests remain passing (no breaking changes)
  - All 4 tests pass (3 books tests + 1 health test)

## Context

**Story Branch**: story/1.1-add-get-health-endpoint (already created by prior stage)  
**Code Root**: src/ (brownfield, existing Express app)  
**Test Root**: test/ (existing node:test + node:http pattern)  
**Tech Stack**: Node.js >= 20, Express ^4.19.2, node:test, node:http  
**Dependencies**: none (no new package.json entries)  

## Dependencies (from Story 1.1)

**Requires**: none (no prerequisites; story is immediately startable)  
**Enables**: none (this is the only story in the epic)  
**Shared Files**: none (endpoint and test are isolated)  

## Completion Criteria

- [x] Step 1: Endpoint registered in `src/app.js` and returns `{"status": "ok"}` with HTTP 200
- [x] Step 2: Test written in `test/health.test.js` with one passing test case
- [x] Step 3: `npm test` passes; all 4 tests pass; no breaking changes

---

**Status**: COMPLETED  
**Tests Passing**: 4/4 (3 books + 1 health)  
**Coverage**: All 7 requirements (REQ-F-001 through REQ-NF-003) satisfied  
**Files Modified**: src/app.js (endpoint), test/health.test.js (test)  
**Dependencies Added**: none  
**Commits**: 1 (story work already committed as "Story 1.1: Add GET /health endpoint")
