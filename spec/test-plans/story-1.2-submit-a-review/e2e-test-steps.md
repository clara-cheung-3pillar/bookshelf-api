# E2E Test Steps — Story 1.2: Submit a review

**Purpose**: Full write-side borrower journey — borrow, return, review. Also covers the negative journeys (not returned, already reviewed).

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

### TC-E2E-01 — Full borrow-return-review journey (happy path)

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Fresh server; book 1 available |
| **Test data** | Borrower "sam"; rating 5; comment "A must-read" |

**Steps**
1. Start server: `npm start`
2. Borrow: `POST /books/1/loans` body `{"borrower":"sam"}`; record `loan.id`
3. Return: `POST /loans/<id>/return`; verify `loan.returnedAt` is set
4. Review: `POST /books/1/reviews` body `{"borrower":"sam","rating":5,"comment":"A must-read"}`
5. Verify review was recorded: `GET /books/1/reviews`
6. Verify average: `GET /books/1`

**Expected result**
- Step 4: Status 201, review object with all 6 fields
- Step 5: Array includes review with rating 5
- Step 6: `averageRating` is `5.0`

**Pass/Fail criteria**: All steps produce expected results.
**Cleanup**: Restart server.

---

### TC-E2E-02 — Borrower cannot review before returning

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | "alex" has an active (not returned) loan for book 2 |
| **Test data** | Borrower "alex"; rating 4 |

**Steps**
1. Start server
2. Borrow: `POST /books/2/loans` body `{"borrower":"alex"}` — do NOT return it
3. Attempt review: `POST /books/2/reviews` body `{"borrower":"alex","rating":4}`

**Expected result**
- Step 3: Status 403
- Body has `error` field

**Pass/Fail criteria**: Status 403 — borrow without return does not grant review eligibility.
**Cleanup**: Restart server.

---

### TC-E2E-03 — Borrower cannot submit a second review for the same book

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | "sam" has completed a loan for book 3 and has already reviewed it |
| **Test data** | Second review attempt: rating 1 |

**Steps**
1. Create completed loan for "sam" on book 3 and submit first review (rating 5)
2. Attempt second review: `POST /books/3/reviews` body `{"borrower":"sam","rating":1}`

**Expected result**
- Step 2: Status 409
- GET /books/3/reviews still returns exactly one review

**Pass/Fail criteria**: Status 409 on second review attempt; count remains 1.
**Cleanup**: Restart server.
