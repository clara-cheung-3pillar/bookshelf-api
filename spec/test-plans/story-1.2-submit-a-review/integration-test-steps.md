# Integration Test Steps — Story 1.2: Submit a review

**Purpose**: Verify the boundary between the route layer and the data layer for review creation, eligibility checks, and duplicate detection.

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

### TC-INT-01 — Review created and retrievable via GET /books/:id/reviews

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running; "sam" has a completed loan for book 1 |
| **Test data** | borrower "sam", rating 4, comment "Solid" |

**Steps**
1. Start server
2. Create loan for book 1 (borrower "sam"), return it
3. POST /books/1/reviews `{"borrower":"sam","rating":4,"comment":"Solid"}`
4. GET /books/1/reviews

**Expected result**
- Step 3: Status 201
- Step 4: Status 200, array includes the review created in step 3

**Pass/Fail criteria**: Review persisted and readable.
**Cleanup**: Restart server.

---

### TC-INT-02 — Review affects averageRating on GET /books/:id

| Field | Value |
|---|---|
| **Traces to** | AC-1 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Book 2 has no reviews; "sam" has a completed loan |
| **Test data** | rating 5 |

**Steps**
1. Create and return loan for book 2 (borrower "sam")
2. POST /books/2/reviews `{"borrower":"sam","rating":5}`
3. GET /books/2

**Expected result**
- Step 3: `averageRating` is `5.0`

**Pass/Fail criteria**: `averageRating` reflects the new review.
**Cleanup**: Restart server.

---

### TC-INT-03 — Validation fires before any store call (400 on missing rating)

| Field | Value |
|---|---|
| **Traces to** | AC-2 / REQ-NF-01 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | POST /books/1/reviews `{"borrower":"sam"}` |

**Steps**
1. Send POST /books/1/reviews `{"borrower":"sam"}` (no rating)

**Expected result**
- Status: 400
- No review created — GET /books/1/reviews still returns `[]`

**Pass/Fail criteria**: Status 400 and store unmodified.
**Cleanup**: None.

---

### TC-INT-04 — Book existence check (404 before eligibility check)

| Field | Value |
|---|---|
| **Traces to** | AC-3 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | POST /books/9999/reviews `{"borrower":"sam","rating":4}` |

**Steps**
1. Send POST /books/9999/reviews `{"borrower":"sam","rating":4}`

**Expected result**
- Status: 404 (not 403 or 409 — book check comes first)

**Pass/Fail criteria**: Status 404.
**Cleanup**: None.

---

### TC-INT-05 — Return-check fires correctly (403 for borrower with active loan only)

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | "sam" has an ACTIVE (not returned) loan for book 1 |
| **Test data** | POST /books/1/loans `{"borrower":"sam"}` — do NOT return it |

**Steps**
1. POST loan for book 1 (borrower "sam") — do not return it
2. POST /books/1/reviews `{"borrower":"sam","rating":4}`

**Expected result**
- Status: 403

**Pass/Fail criteria**: Active loan does not count as eligibility; status is 403.
**Cleanup**: Restart server.

---

### TC-INT-06 — Return-check fires correctly (403 for borrower who never borrowed)

| Field | Value |
|---|---|
| **Traces to** | AC-4 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running; "nobody" has no loan history |
| **Test data** | POST /books/1/reviews `{"borrower":"nobody","rating":3}` |

**Steps**
1. Send POST /books/1/reviews `{"borrower":"nobody","rating":3}`

**Expected result**
- Status: 403

**Pass/Fail criteria**: Status 403.
**Cleanup**: None.

---

### TC-INT-07 — Duplicate check fires after successful first review (409)

| Field | Value |
|---|---|
| **Traces to** | AC-5 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | "sam" has submitted one review for book 1 |
| **Test data** | Second POST /books/1/reviews `{"borrower":"sam","rating":1}` |

**Steps**
1. Create completed loan for "sam" on book 1 and submit first review (rating 5)
2. POST /books/1/reviews `{"borrower":"sam","rating":1}`

**Expected result**
- Step 2: Status 409
- GET /books/1/reviews still returns exactly one review (the original)

**Pass/Fail criteria**: Status 409 on duplicate; store has exactly one review.
**Cleanup**: Restart server.
