# Integration Test Steps — Story 1.1: Read reviews and average rating

**Purpose**: Verify the boundary between the route layer (src/app.js) and the data layer (src/store.js) for review read operations.

## System Under Test

| Item | Value |
|---|---|
| Branch | `epic/book-reviews` |
| This story's PR | merged into `epic/book-reviews` |
| Confirm the story is in the build | `git log --oneline` shows Story 1.1 commit |
| How to build and run it | Follow the project's README (`npm install && npm start`) |
| Local base URL / port | `http://localhost:3000` (or `PORT` env var) |
| Local services that must be up | None — in-memory store |
| Test data / accounts to seed | Server auto-seeds 4 books on startup |

---

### TC-INT-01 — GET /books/:id/reviews returns empty array for a book with no reviews

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running locally; book id=1 exists and has no reviews |
| **Test data** | Book id=1 (seeded) |

**Steps**
1. Start the server: `npm start`
2. Send `GET http://localhost:3000/books/1/reviews`

**Expected result**
- HTTP status: `200 OK`
- Response body: `[]` (empty JSON array)
- Content-Type: `application/json`

**Pass/Fail criteria**: Status 200 and body is `[]`. Any other status or non-empty body is a FAIL.
**Cleanup**: None required (read-only).

---

### TC-INT-02 — GET /books/:id/reviews returns all reviews for a book that has reviews

| Field | Value |
|---|---|
| **Traces to** | AC-2 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running; "sam" has a completed loan for book 2 and has submitted a review |
| **Test data** | Manually POST a loan for book 2 (borrower "sam"), return it, then POST a review (rating 4, comment "Good") |

**Steps**
1. Start the server: `npm start`
2. Send `POST http://localhost:3000/books/2/loans` body `{"borrower":"sam"}`; record loan id
3. Send `POST http://localhost:3000/loans/<id>/return`
4. Send `POST http://localhost:3000/books/2/reviews` body `{"borrower":"sam","rating":4,"comment":"Good"}`
5. Send `GET http://localhost:3000/books/2/reviews`

**Expected result**
- HTTP status: `200 OK`
- Response body: JSON array with exactly one object containing `borrower: "sam"`, `rating: 4`, `comment: "Good"`, `bookId: 2`
- Each review object has fields: `id`, `bookId`, `borrower`, `rating`, `comment`, `createdAt`

**Pass/Fail criteria**: Status 200, array contains the review, all required fields present.
**Cleanup**: Restart the server to reset state (in-memory store).

---

### TC-INT-03 — GET /books/:id/reviews returns 404 for a non-existent book

| Field | Value |
|---|---|
| **Traces to** | AC-3 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | Book id 9999 (does not exist) |

**Steps**
1. Start the server: `npm start`
2. Send `GET http://localhost:3000/books/9999/reviews`

**Expected result**
- HTTP status: `404 Not Found`
- Response body: `{"error":"Book not found"}`

**Pass/Fail criteria**: Status 404, body contains `error` field. Any 200 or 500 is a FAIL.
**Cleanup**: None required.

---

### TC-INT-04 — GET /books/:id returns averageRating null when book has no reviews

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running; book id=3 has no reviews |
| **Test data** | Book id=3 (seeded, no reviews added) |

**Steps**
1. Start the server: `npm start`
2. Send `GET http://localhost:3000/books/3`

**Expected result**
- HTTP status: `200 OK`
- Response body includes `"averageRating": null`
- All existing fields (`id`, `title`, `author`, `year`, `available`) are still present

**Pass/Fail criteria**: Status 200, `averageRating` is `null`, no existing fields removed.
**Cleanup**: None required.

---

### TC-INT-05 — GET /books/:id returns correct averageRating when reviews exist

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running; book id=4 has no reviews initially |
| **Test data** | Two completed loans for book id=4, then reviews: rating 4 (borrower "sam"), rating 5 (borrower "alex") |

**Steps**
1. Start the server: `npm start`
2. POST loan for book 4 (borrower "sam"), return it, POST review with rating 4
3. POST loan for book 4 (borrower "alex"), return it, POST review with rating 5
4. Send `GET http://localhost:3000/books/4`

**Expected result**
- HTTP status: `200 OK`
- Response body includes `"averageRating": 4.5` (arithmetic mean of 4 and 5, 1 decimal place)

**Pass/Fail criteria**: Status 200, `averageRating` is exactly `4.5`.
**Cleanup**: Restart server to reset state.

---

### TC-INT-06 — Average rating rounds to 1 decimal place (3 reviews)

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | Integration |
| **Priority** | P2 |
| **Preconditions** | Server running; book id=1 has no reviews |
| **Test data** | Three completed loans, then reviews: rating 1 ("sam"), rating 2 ("alex"), rating 5 ("bob") |

**Steps**
1. Start the server: `npm start`
2. Create completed loans and reviews for book 1 with ratings 1, 2, and 5 from different borrowers
3. Send `GET http://localhost:3000/books/1`

**Expected result**
- Response includes `"averageRating": 2.7` (mean of 1+2+5=8/3=2.666... → 2.7)

**Pass/Fail criteria**: `averageRating` is `2.7` (1 decimal place, not 2.666 or 2.67).
**Cleanup**: Restart server.
