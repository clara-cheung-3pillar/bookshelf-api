# Security Test Steps — Story 1.1: Paginate and sort GET /books

**Scope**: Input validation hardening (REQ-F-07 / REQ-NF-04) and Security Baseline compliance for the modified `GET /books` endpoint.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `epic/books-pagination-sorting` |
| This story's PR | Merged into the epic branch before running |
| Local base URL | `http://localhost:3000` |

---

### TC-SEC-01 — No stack trace exposed on invalid input

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-NF-04 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `sort='; DROP TABLE books; --` (SQL injection probe, unusual input) |

**Steps**
1. Send `GET http://localhost:3000/books?sort=%27%3B+DROP+TABLE+books%3B+--`
2. Inspect the response body.

**Expected result**
- Status: `400 Bad Request`
- Body contains `error` field with a safe, descriptive message
- Body does NOT contain: stack traces, file paths, internal variable names, or any content resembling a runtime error dump

**Pass/Fail criteria**: Any stack trace or internal error detail in the response is a FAIL (Security Baseline — no internal info leakage).
**Cleanup**: None

---

### TC-SEC-02 — Extremely large page/limit values handled safely

| Field | Value |
|-------|-------|
| **Traces to** | REQ-NF-04 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running |
| **Test data** | `page=999999999`, `limit=999999999` |

**Steps**
1. Send `GET http://localhost:3000/books?page=999999999&limit=999999999`
2. Confirm the server responds within a reasonable time (< 5 seconds) without crashing.
3. Inspect response body.

**Expected result**
- Status: `200 OK` (large but valid integers are technically valid params; `data` will be `[]` for a large page)
- OR `400` if the implementation caps `limit` to a maximum — either is acceptable as long as the server does not crash and the response is valid JSON.
- No server error (5xx) response.

**Pass/Fail criteria**: Server must remain alive and return a non-5xx JSON response.
**Cleanup**: None

---

### TC-SEC-03 — Non-numeric page/limit values rejected

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-F-07 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `page=abc`, `limit=xyz` |

**Steps**
1. Send `GET http://localhost:3000/books?page=abc`
2. Inspect status and body.
3. Send `GET http://localhost:3000/books?limit=xyz`
4. Inspect status and body.

**Expected result**
- Both requests: `400 Bad Request` with `error` field
- No 200 with NaN/undefined values in the response envelope

**Pass/Fail criteria**: NaN or undefined values appearing in response data is a FAIL.
**Cleanup**: None
