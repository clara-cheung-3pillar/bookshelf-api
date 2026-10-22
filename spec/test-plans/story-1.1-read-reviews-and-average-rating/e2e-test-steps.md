# E2E Test Steps — Story 1.1: Read reviews and average rating

**Purpose**: Full read-side journey — a borrower completes a loan, submits a review (via Story 1.2 endpoint), and the team reads the reviews and average rating.

## System Under Test

| Item | Value |
|---|---|
| Branch | `epic/book-reviews` |
| This story's PR | merged into `epic/book-reviews` |
| How to build and run | Follow project README |
| Local base URL / port | `http://localhost:3000` |
| Local services | None |
| Test data | Server auto-seeds books; loans and reviews created during test |

---

### TC-E2E-01 — Read journey: book with no reviews shows null average and empty review list

| Field | Value |
|---|---|
| **Traces to** | AC-1, AC-4 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Fresh server start (no reviews in store) |
| **Test data** | Book id=1 |

**Steps**
1. Start the server: `npm start`
2. Send `GET http://localhost:3000/books/1`
3. Note the `averageRating` field value
4. Send `GET http://localhost:3000/books/1/reviews`

**Expected result**
- Step 2: `averageRating` is `null` in the response
- Step 4: Response is `[]`

**Pass/Fail criteria**: Both assertions pass.
**Cleanup**: None.

---

### TC-E2E-02 — Read journey: team sees a review and updated average after a borrower reviews

| Field | Value |
|---|---|
| **Traces to** | AC-2, AC-5 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Fresh server; book 2 available |
| **Test data** | Borrower "sam"; rating 4; comment "Very useful" |

**Steps**
1. Start the server: `npm start`
2. POST loan: `POST /books/2/loans` body `{"borrower":"sam"}`; record loan id
3. Return loan: `POST /loans/<id>/return`
4. Submit review: `POST /books/2/reviews` body `{"borrower":"sam","rating":4,"comment":"Very useful"}`; expect 201
5. Read reviews: `GET /books/2/reviews`
6. Read book: `GET /books/2`

**Expected result**
- Step 4: Status 201, review object returned
- Step 5: Status 200, array contains review with borrower "sam", rating 4, comment "Very useful"
- Step 6: `averageRating` is `4.0`

**Pass/Fail criteria**: All three assertions pass.
**Cleanup**: Restart server.

---

### TC-E2E-03 — Read journey: average rating updates correctly after a second review

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Book 3 has one review with rating 5 (from a prior step) |
| **Test data** | Second reviewer "alex"; rating 3 |

**Steps**
1. Ensure book 3 has one review (rating 5 from "sam") already
2. Create a completed loan for book 3 from "alex" and return it
3. Submit review: `POST /books/3/reviews` body `{"borrower":"alex","rating":3}`; expect 201
4. Send `GET http://localhost:3000/books/3`

**Expected result**
- `averageRating` is `4.0` (mean of 5 and 3)

**Pass/Fail criteria**: `averageRating` is `4.0` after both reviews.
**Cleanup**: Restart server.

---

### TC-E2E-04 — Librarian reads average rating to assess book quality

| Field | Value |
|---|---|
| **Traces to** | AC-4, AC-5 |
| **Type** | E2E |
| **Priority** | P2 |
| **Preconditions** | Book 4 has two reviews: ratings 2 and 4 |
| **Test data** | Book id=4 |

**Steps**
1. Ensure book 4 has two reviews (ratings 2 and 4)
2. Send `GET http://localhost:3000/books/4`

**Expected result**
- Status: 200
- `averageRating`: 3.0

**Pass/Fail criteria**: `averageRating` is `3.0`.
**Cleanup**: Restart server.
