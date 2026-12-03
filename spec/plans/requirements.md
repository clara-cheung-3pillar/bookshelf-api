# Requirements: Add GET /books/count Endpoint

## Intent Summary

**Request Type**: New Feature  
**Scope**: Single endpoint addition with integration test  
**Complexity**: Trivial  
**Risk Level**: Very Low  

The user requests a new `GET /books/count` endpoint that returns the total number of books in the store. This is a lightweight, independent feature with no impact on existing functionality.

---

## Functional Requirements

| ID | Requirement | Acceptance Criteria |
|----|-------------|-------------------|
| REQ-F-1 | Endpoint exists and is reachable | `GET /books/count` responds with HTTP 200 |
| REQ-F-2 | Response body format is correct | Response is valid JSON with shape `{"count": <number>}` |
| REQ-F-3 | Count reflects current store state | The `count` value equals the total number of books currently in the store |
| REQ-F-4 | No existing code is modified | All existing endpoints and tests remain unchanged |

---

## Non-Functional Requirements

| ID | Requirement | Note |
|----|-------------|------|
| REQ-NF-1 | Code patterns | Follow existing code patterns in `src/app.js` |
| REQ-NF-2 | Reuse existing logic | Use existing `store.listBooks()` function to retrieve the count |
| REQ-NF-3 | Test patterns | Test follows the pattern of existing endpoint tests (e.g., `/health` endpoint) |

---

## Testing Requirements

| ID | Requirement | Detail |
|----|-------------|--------|
| REQ-TEST-1 | Add exactly one integration test | Test verifies HTTP 200 response, valid JSON response body, and correct count value |
| REQ-TEST-2 | No existing tests are modified | All 7 existing tests continue to pass unchanged |

---

## Assumptions

- The endpoint should use the existing `store.listBooks()` function to calculate the count
- The seeded test store with 4 books is the expected baseline for test data
- No authentication or authorization is required for this public endpoint
- No rate limiting or caching is specified
- Performance and scalability constraints are not applicable to this lightweight query

---

## Context Project Artifacts Consulted

- `spec/plans/epic-brief.md` — Acceptance criteria and implementation notes
- `spec/plans/technology-stack.md` — Express 4.x, Node.js built-in test runner
- `spec/plans/business-overview.md` — Business context for the bookshelf-api service

---

## Design References

None — this feature has no UI, design mockups, or external design constraints.

---

## Traceability

All requirements are derived from the Epic Brief. Each requirement maps directly to an acceptance criterion or scope statement. Test requirements are independent of code requirements, allowing parallel verification.
