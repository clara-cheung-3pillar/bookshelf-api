# API Test Steps — Story 1.2: Submit a review

**Purpose**: Verify the HTTP contract for POST /books/:id/reviews across all documented status codes.

## System Under Test

| Item | Value |
|---|---|
| Branch | `epic/book-reviews` |
| This story's PR | merged into `epic/book-reviews` |
| How to build and run | Follow project README (`npm install && npm start`) |
| Local base URL / port | `http://localhost:3000` |
| Local services | None |
| Test data | Server auto-seeds 4 books; loans/reviews created during test |

---

### TC-API-01 — Happy path: borrower with completed loan submits a review with comment

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; "sam" has a completed loan for book 1 |
| **Test data** | `{"borrower":"sam","rating":5,"comment":"Excellent book"}` |

**Steps**
1. Create and return a loan for book 1: `POST /books/1/loans {borrower:"sam"}`, then `POST /loans/<id>/return`
2. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"sam","rating":5,"comment":"Excellent book"}`

**Expected result**
- Status: `201 Created`
- Body: `{id:<int>, bookId:1, borrower:"sam", rating:5, comment:"Excellent book", createdAt:<ISO-8601>}`
- All 6 fields present with correct types (id and bookId are integers, rating is integer, createdAt is a string)

**Pass/Fail criteria**: Status 201, all 6 fields present and correct.
**Cleanup**: Restart server.

---

### TC-API-02 — Happy path: review without comment stores null comment

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; "sam" has a completed loan for book 1 |
| **Test data** | `{"borrower":"sam","rating":3}` (no comment) |

**Steps**
1. Create and return a loan for book 1
2. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"sam","rating":3}`

**Expected result**
- Status: `201 Created`
- Body: `comment` field is `null`

**Pass/Fail criteria**: Status 201, `comment` is `null`.
**Cleanup**: Restart server.

---

### TC-API-03 — Missing borrower returns 400

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `{"rating":4}` |

**Steps**
1. Send `POST http://localhost:3000/books/1/reviews` with body `{"rating":4}`

**Expected result**
- Status: `400 Bad Request`
- Body: `{"error":"<descriptive message>"}`

**Pass/Fail criteria**: Status 400, body has `error` field.
**Cleanup**: None.

---

### TC-API-04 — Missing rating returns 400

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `{"borrower":"sam"}` |

**Steps**
1. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"sam"}`

**Expected result**
- Status: `400 Bad Request`
- Body has `error` field

**Pass/Fail criteria**: Status 400.
**Cleanup**: None.

---

### TC-API-05 — Rating below 1 returns 400

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `{"borrower":"sam","rating":0}` |

**Steps**
1. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"sam","rating":0}`

**Expected result**
- Status: `400 Bad Request`

**Pass/Fail criteria**: Status 400.
**Cleanup**: None.

---

### TC-API-06 — Rating above 5 returns 400

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `{"borrower":"sam","rating":6}` |

**Steps**
1. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"sam","rating":6}`

**Expected result**
- Status: `400 Bad Request`

**Pass/Fail criteria**: Status 400.
**Cleanup**: None.

---

### TC-API-07 — Non-integer rating (float) returns 400

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running |
| **Test data** | `{"borrower":"sam","rating":3.5}` |

**Steps**
1. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"sam","rating":3.5}`

**Expected result**
- Status: `400 Bad Request`

**Pass/Fail criteria**: Status 400 (non-integer is invalid per AC-2).
**Cleanup**: None.

---

### TC-API-08 — Book not found returns 404

| Field | Value |
|---|---|
| **Traces to** | AC-3 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | POST /books/9999/reviews `{"borrower":"sam","rating":4}` |

**Steps**
1. Send `POST http://localhost:3000/books/9999/reviews` with body `{"borrower":"sam","rating":4}`

**Expected result**
- Status: `404 Not Found`
- Body: `{"error":"Book not found"}`

**Pass/Fail criteria**: Status 404.
**Cleanup**: None.

---

### TC-API-09 — Borrower without a completed loan returns 403

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; "stranger" has no loan history for book 1 |
| **Test data** | `{"borrower":"stranger","rating":4}` |

**Steps**
1. Send `POST http://localhost:3000/books/1/reviews` with body `{"borrower":"stranger","rating":4}`

**Expected result**
- Status: `403 Forbidden`
- Body has `error` field

**Pass/Fail criteria**: Status 403, not 201.
**Cleanup**: None.

---

### TC-API-10 — Duplicate review from same borrower returns 409

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; "sam" has already submitted a review for book 1 |
| **Test data** | Repeat `POST /books/1/reviews {borrower:"sam",rating:2}` |

**Steps**
1. Complete loan and submit a first review for book 1 (borrower "sam")
2. Send `POST http://localhost:3000/books/1/reviews` again with body `{"borrower":"sam","rating":2}`

**Expected result**
- Status: `409 Conflict`
- Body has `error` field

**Pass/Fail criteria**: Status 409 on the second POST.
**Cleanup**: Restart server.
