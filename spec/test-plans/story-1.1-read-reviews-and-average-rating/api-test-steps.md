# API Test Steps — Story 1.1: Read reviews and average rating

**Purpose**: Verify the HTTP contracts for GET /books/:id/reviews (new endpoint) and GET /books/:id (modified endpoint).

## System Under Test

| Item | Value |
|---|---|
| Branch | `epic/book-reviews` |
| This story's PR | merged into `epic/book-reviews` |
| How to build and run it | Follow project README (`npm install && npm start`) |
| Local base URL / port | `http://localhost:3000` |
| Local services | None |
| Test data | Server auto-seeds 4 books |

---

### TC-API-01 — GET /books/:id/reviews happy path (no reviews)

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; book 1 has no reviews |
| **Test data** | GET /books/1/reviews |

**Steps**
1. Send `GET http://localhost:3000/books/1/reviews`

**Expected result**
- Status: `200`
- Body: `[]`
- Header: `Content-Type: application/json`

**Pass/Fail criteria**: Exact match on status 200 and body `[]`.
**Cleanup**: None.

---

### TC-API-02 — GET /books/:id/reviews returns review objects with correct shape

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; book 2 has one review (see setup below) |
| **Test data** | Setup: borrow book 2 as "sam", return it, POST review {borrower:"sam",rating:5,comment:"Great"} |

**Steps**
1. Setup: POST loan, return, POST review for book 2
2. Send `GET http://localhost:3000/books/2/reviews`

**Expected result**
- Status: `200`
- Body: array with one object: `{id:<int>, bookId:2, borrower:"sam", rating:5, comment:"Great", createdAt:<ISO-8601-string>}`
- No extra or missing fields

**Pass/Fail criteria**: All 6 fields present with correct types; no extra fields.
**Cleanup**: Restart server.

---

### TC-API-03 — GET /books/:id/reviews with non-integer id

| Field | Value |
|---|---|
| **Traces to** | AC-2 / REQ-NF-01 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running |
| **Test data** | GET /books/abc/reviews |

**Steps**
1. Send `GET http://localhost:3000/books/abc/reviews`

**Expected result**
- Status: `404` (book "abc" parsed as NaN → not found)
- Body: `{"error":"Book not found"}`

**Pass/Fail criteria**: Does not crash; returns 404 with error shape.
**Cleanup**: None.

---

### TC-API-04 — GET /books/:id/reviews for non-existent book

| Field | Value |
|---|---|
| **Traces to** | AC-3 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | GET /books/9999/reviews |

**Steps**
1. Send `GET http://localhost:3000/books/9999/reviews`

**Expected result**
- Status: `404`
- Body: `{"error":"Book not found"}`

**Pass/Fail criteria**: Status 404, body matches.
**Cleanup**: None.

---

### TC-API-05 — GET /books/:id includes averageRating null when no reviews

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; book 3 has no reviews |
| **Test data** | GET /books/3 |

**Steps**
1. Send `GET http://localhost:3000/books/3`

**Expected result**
- Status: `200`
- Body contains `averageRating: null` alongside `id`, `title`, `author`, `year`, `available`
- `averageRating` key is always present (not omitted when null)

**Pass/Fail criteria**: `averageRating` present and is `null`; no existing fields removed.
**Cleanup**: None.

---

### TC-API-06 — GET /books/:id includes correct averageRating when reviews exist

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; book 4 has two reviews: ratings 3 and 4 |
| **Test data** | Setup: borrow/return book 4 twice (borrowers "sam" and "alex"), submit ratings 3 and 4 |

**Steps**
1. Setup loans and reviews for book 4
2. Send `GET http://localhost:3000/books/4`

**Expected result**
- Status: `200`
- Body contains `averageRating: 3.5`

**Pass/Fail criteria**: `averageRating` is `3.5` (1 decimal place).
**Cleanup**: Restart server.
