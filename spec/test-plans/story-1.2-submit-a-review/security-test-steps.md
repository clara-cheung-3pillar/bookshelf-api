# Security Test Steps — Story 1.2: Submit a review

**Purpose**: Verify eligibility enforcement integrity, duplicate check robustness, input injection handling, and error shape for the POST /books/:id/reviews endpoint.

## System Under Test

| Item | Value |
|---|---|
| Branch | `epic/book-reviews` |
| This story's PR | merged into `epic/book-reviews` |
| How to build and run | Follow project README |
| Local base URL / port | `http://localhost:3000` |
| Local services | None |
| Test data | Server auto-seeds 4 books |

---

### TC-SEC-01 — Return-check uses exact string match (ARCH-04, SEC-02 / Insecure Design)

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | "sam" has a completed loan for book 1; "SAM" (different case) has no loan history |
| **Test data** | Attempt review with borrower "SAM" (uppercase) |

**Steps**
1. Create completed loan for "sam" on book 1
2. POST /books/1/reviews `{"borrower":"SAM","rating":4}`

**Expected result**
- Status: 403 (case-sensitive match — "SAM" != "sam")
- "SAM" must not be granted eligibility based on "sam"'s loan

**Pass/Fail criteria**: Status 403. A status 201 here is a security FAIL — eligibility bypass.
**Cleanup**: Restart server.

---

### TC-SEC-02 — Injection-style borrower name does not cause 500 (SEC-02)

| Field | Value |
|---|---|
| **Traces to** | AC-2 / AC-4 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running |
| **Test data** | `{"borrower":"' OR '1'='1","rating":4}` (SQL-injection-style, harmless for in-memory store) |

**Steps**
1. POST /books/1/reviews body `{"borrower":"' OR '1'='1","rating":4}`
2. Check response

**Expected result**
- Status: 403 (no completed loan for that borrower string) — NOT 500 or 201
- No stack trace in response

**Pass/Fail criteria**: Status is 4xx, no 500, no stack trace.
**Cleanup**: None.

---

### TC-SEC-03 — Duplicate check uses exact string match — case-sensitive (SEC-02)

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | "sam" has submitted a review for book 1 |
| **Test data** | Second review attempt with borrower "Sam" (capitalized) |

**Steps**
1. Create completed loan and review for "sam" on book 1
2. Also create a completed loan for "Sam" (different capitalization) on book 1
3. POST /books/1/reviews `{"borrower":"Sam","rating":2}`

**Expected result**
- Status: 201 (if "Sam" has a completed loan, "Sam" is treated as a different borrower — one review per borrower/book with exact match)
- GET /books/1/reviews returns two reviews: one for "sam", one for "Sam"

**Pass/Fail criteria**: Confirms exact-string identity model; "Sam" and "sam" are treated as distinct borrowers.
**Cleanup**: Restart server.

---

### TC-SEC-04 — Error responses do not expose internal state (SEC-02 / ARCH-03)

| Field | Value |
|---|---|
| **Traces to** | AC-2 / REQ-NF-02 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | POST /books/1/reviews `{}` (empty body) |

**Steps**
1. POST /books/1/reviews with empty body `{}`
2. Inspect response body for stack traces, file paths, variable names

**Expected result**
- Status: 400
- Body: `{"error":"<human-readable message>"}` only — no stack trace, no path disclosure

**Pass/Fail criteria**: Body has only `error` key with a string value.
**Cleanup**: None.
