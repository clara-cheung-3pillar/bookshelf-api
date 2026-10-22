EPIC TICKET: none (no Parent Epic recorded)

# Stories — bookshelf-api Health Endpoint

> **Existing-system context derived locally; Atlas was not consulted.**

---

## Story 1.1 — Add GET /health endpoint

**As a** developer or service operator,
**I want** a `GET /health` endpoint on bookshelf-api,
**So that** I can confirm the service is alive and inspect its uptime and book count without touching data endpoints.

**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05, REQ-F-06, REQ-NF-01, REQ-NF-02, REQ-NF-03, REQ-NF-04

**Persona**: Developer / Service Operator

### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | `GET /health` returns HTTP `200 OK`. *(covers REQ-F-01, REQ-F-02)* |
| AC-2 | The response body is a JSON object containing `status: "ok"`. *(covers REQ-F-03)* |
| AC-3 | The response body contains `uptimeSeconds` — a finite number ≥ 0. *(covers REQ-F-04)* |
| AC-4 | The response body contains `bookCount` — a non-negative integer equal to the number of books currently in the store. *(covers REQ-F-05)* |
| AC-5 | A test (using `node:test` + `node:assert`, no new deps) asserts AC-1 through AC-4 for the endpoint. *(covers REQ-F-06, REQ-NF-01, REQ-NF-02)* |

### Notes
- Implementation: a single route added to `src/app.js`; no new source files.
- Uses `process.uptime()` for uptime and `store.listBooks().length` for book count.
- No authentication required (REQ-NF-03).
- Endpoint returns no credentials, PII, or stack traces (REQ-NF-04 — Security Baseline).

---

## Requirements Coverage Matrix

| REQ-ID | Requirement (short) | Covered by Story | Status |
|---|---|---|---|
| REQ-F-01 | Expose GET /health | 1.1 AC-1 | Fully covered |
| REQ-F-02 | Return HTTP 200 | 1.1 AC-1 | Fully covered |
| REQ-F-03 | Body: status "ok" | 1.1 AC-2 | Fully covered |
| REQ-F-04 | Body: uptimeSeconds (number) | 1.1 AC-3 | Fully covered |
| REQ-F-05 | Body: bookCount (integer) | 1.1 AC-4 | Fully covered |
| REQ-F-06 | Test for all three fields | 1.1 AC-5 | Fully covered |
| REQ-NF-01 | Single route, no new src files | 1.1 AC-5 Notes | Fully covered |
| REQ-NF-02 | node:test + node:assert only | 1.1 AC-5 | Fully covered |
| REQ-NF-03 | No auth required | 1.1 Notes | Fully covered |
| REQ-NF-04 | No sensitive data in response | 1.1 Notes | Fully covered |

**Coverage check**: 10/10 REQ-IDs fully covered by story 1.1 ACs.

**Granularity check**: 1 story, 5 ACs (≤ 5 ceiling), 1 newly-touched layer (route in app.js), single scenario class (happy path — health always succeeds), no conjunction in title. 0 ceiling violations.
