# Security Test Steps — Story 1.1: Read reviews and average rating

**Purpose**: Verify input handling, error shape, and absence of sensitive data in responses for read-side review endpoints.

## System Under Test

| Item | Value |
|---|---|
| Branch | `epic/book-reviews` |
| This story's PR | merged into `epic/book-reviews` |
| How to build and run | Follow project README |
| Local base URL / port | `http://localhost:3000` |
| Local services | None |
| Test data | Server auto-seeds books |

---

### TC-SEC-01 — Error response does not expose internal details (ARCH-03, SECURITY-16)

| Field | Value |
|---|---|
| **Traces to** | AC-3 / REQ-NF-02 |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | GET /books/9999/reviews |

**Steps**
1. Send `GET http://localhost:3000/books/9999/reviews`
2. Inspect the response body for stack traces, file paths, or internal variable names

**Expected result**
- Status: `404`
- Body: `{"error":"Book not found"}` — no stack trace, no path disclosure, no internal field names

**Pass/Fail criteria**: Body has only `error` field with a human-readable message. Any stack trace or internal disclosure is a FAIL.
**Cleanup**: None.

---

### TC-SEC-02 — Non-integer book ID does not cause a 500 or unhandled error

| Field | Value |
|---|---|
| **Traces to** | AC-3 / REQ-NF-01 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running |
| **Test data** | GET /books/'; DROP TABLE books;--/reviews (injection-style) |

**Steps**
1. Send `GET http://localhost:3000/books/'; DROP TABLE books;--/reviews`
2. Check the response status and body

**Expected result**
- Status: `404` (or another 4xx — treated as a non-existent book ID)
- No 500 Internal Server Error
- No stack trace in the response body

**Pass/Fail criteria**: Status is 4xx, no 500, no stack trace. (This is an in-memory store with no SQL — the test confirms the API is robust, not that it is vulnerable to SQL injection.)
**Cleanup**: None.

---

### TC-SEC-03 — averageRating in GET /books/:id does not expose review author data

| Field | Value |
|---|---|
| **Traces to** | AC-4 / AC-5 |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Book 2 has at least one review |
| **Test data** | GET /books/2 |

**Steps**
1. Add a review for book 2 (borrower "sam", rating 4)
2. Send `GET http://localhost:3000/books/2`

**Expected result**
- Response body contains `averageRating` (a number or null)
- Response body does NOT contain individual borrower names, individual ratings, comments, or any review detail — only the aggregate average

**Pass/Fail criteria**: `averageRating` present, no review-level PII in the book response.
**Cleanup**: Restart server.
