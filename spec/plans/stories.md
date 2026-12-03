# User Stories: Add GET /books/count Endpoint

EPIC TICKET: none (no Parent Epic recorded)

## Epic: Add GET /books/count Endpoint

Provide a lightweight REST endpoint to query the total number of books in the store.

---

### Story 1.1: Implement GET /books/count Endpoint

**Narrative**  
As an API developer,  
I want to implement a new GET /books/count endpoint,  
So that the API exposes a simple, fast query to retrieve the total book count.

**Persona**: API Developer

**Acceptance Criteria**

1. Endpoint `GET /books/count` is registered in `src/app.js` and responds with HTTP 200 status code.
2. Response body is valid JSON with the shape `{"count": <number>}`, where `count` is a positive integer.
3. The `count` value reflects the current number of books returned by the existing `store.listBooks()` function.
4. No existing endpoints or tests are modified; only new code is added.
5. Implementation follows the existing code patterns in `src/app.js` (e.g., similar to the `/health` endpoint).

**Covers**: REQ-F-1, REQ-F-2, REQ-F-3, REQ-F-4, REQ-NF-1, REQ-NF-2

---

### Story 1.2: Add Integration Test for GET /books/count

**Narrative**  
As a QA engineer,  
I want to add an integration test for the GET /books/count endpoint,  
So that the endpoint's correctness is verified and regressions are detected.

**Persona**: API Developer (testing hat)

**Acceptance Criteria**

1. One integration test is added to the test suite (e.g., `test/health.test.js` or appropriate location).
2. Test verifies that GET /books/count returns HTTP 200 status code.
3. Test verifies that the response body is valid JSON with the shape `{"count": <number>}`.
4. Test verifies that the count value matches the expected number of books in the store (e.g., 4 in the seeded test data).
5. All 7 existing tests (3 store unit tests + 3 health endpoint tests + 1 new test) continue to pass unchanged.

**Covers**: REQ-TEST-1, REQ-TEST-2, REQ-NF-3

---

## Requirements Coverage Matrix

| REQ-ID | Covering Stories | Status |
|--------|------------------|--------|
| REQ-F-1 | Story 1.1 | ✅ Covered (AC 1) |
| REQ-F-2 | Story 1.1 | ✅ Covered (AC 2) |
| REQ-F-3 | Story 1.1 | ✅ Covered (AC 3) |
| REQ-F-4 | Story 1.1 | ✅ Covered (AC 4) |
| REQ-NF-1 | Story 1.1 | ✅ Covered (AC 5) |
| REQ-NF-2 | Story 1.1 | ✅ Covered (AC 3, implicit reuse) |
| REQ-NF-3 | Story 1.2 | ✅ Covered (AC 1, test pattern) |
| REQ-TEST-1 | Story 1.2 | ✅ Covered (ACs 1–4) |
| REQ-TEST-2 | Story 1.2 | ✅ Covered (AC 5) |

**Coverage Status**: ✅ **Complete** — All 9 requirements are covered by the 2 stories. No gaps. No partial coverage.

---

## Granularity Check

| Story | AC Count | Layers | Title Check | Scenario Count | Status |
|-------|----------|--------|-------------|-----------------|--------|
| 1.1 | 5 | 1 (Handler) | ✅ No "and/or" | 1 (happy path) | ✅ Pass |
| 1.2 | 5 | 1 (Test) | ✅ No "and/or" | 1 (happy path) | ✅ Pass |

**Granularity Status**: ✅ **All stories pass ceilings.** No splits needed.

---

## Parallelism Check

Both stories are independent in design and can be initiated in parallel:
- Story 1.1 defines the endpoint logic.
- Story 1.2 defines the test logic.

In execution order, 1.2 would typically follow 1.1 (test after implementation), but they can be assigned to two team members simultaneously and worked on in parallel with a small ordering dependency.

**Parallelism Status**: ✅ **Fits team_size = 2.**
