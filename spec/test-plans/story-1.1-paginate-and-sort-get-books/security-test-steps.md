# Security Test Steps — Story 1.1: Paginate and sort GET /books

> Verifies Security Baseline compliance (REQ-NF-04) for query parameter handling.

---

## Preconditions

1. Story PR merged into `epic/books-pagination-sorting`.
2. Server running at `http://localhost:3000`.

---

## TC-SEC-01 — sort field uses allowlist (no prototype pollution)

**Traces to**: AC-5, REQ-NF-04

**Steps**:
1. Send `GET http://localhost:3000/books?sort=__proto__`
2. Send `GET http://localhost:3000/books?sort=constructor`
3. Send `GET http://localhost:3000/books?sort=toString`

**Expected**:
- All three requests return HTTP 400 with `{ "error": "..." }`
- Server does not crash or return unexpected data

---

## TC-SEC-02 — Extremely large limit value

**Traces to**: REQ-F-08, REQ-NF-04

**Steps**:
1. Send `GET http://localhost:3000/books?limit=99999999`

**Expected**:
- HTTP 400 (rejected; out of range 1–50)

---

## TC-SEC-03 — Negative page and limit values

**Traces to**: REQ-F-08, REQ-NF-04

**Steps**:
1. Send `GET http://localhost:3000/books?page=-1`
2. Send `GET http://localhost:3000/books?limit=-5`

**Expected**:
- Both return HTTP 400 with a descriptive error

---

## TC-SEC-04 — No stack trace or internal detail in error responses

**Traces to**: REQ-NF-04, Security Baseline

**Steps**:
1. Send any invalid request (e.g., `?sort=bad`)
2. Inspect the 400 response body.

**Expected**:
- Response body contains only `{ "error": "<user-facing message>" }`
- No stack trace, no file paths, no internal module names
