# API Test Steps — Story 1.1: Paginate and sort GET /books

## System Under Test
| Item | Value |
|------|-------|
| Branch | `epic/books-pagination-sorting` |
| This story's PR | Merged into the epic branch before running |
| Confirm story is in the build | `git log --oneline | grep pagination` |
| How to build and run | Follow project README (`npm start`) |
| Local base URL | `http://localhost:3000` |

---

### TC-API-01 — Default response shape

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-05, REQ-F-06 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running on `localhost:3000`; in-memory store seeded with 4 books (default seed) |
| **Test data** | No query parameters |

**Steps**
1. Send `GET http://localhost:3000/books`
2. Inspect the response status code.
3. Parse the JSON body.
4. Check that the body is an object (not an array).
5. Check that the body contains keys `data`, `total`, `page`, `limit`.

**Expected result**
- Status: `200 OK`
- Body is a JSON object with keys: `data` (array), `total` (number), `page` (number), `limit` (number)
- `total` = 4
- `page` = 1
- `limit` = 10
- `data` is an array of ≤ 10 book objects; each book has `id`, `title`, `author`, `year`, `available`

**Pass/Fail criteria**: All five assertions above must hold. Any bare array response, wrong key name, or wrong default value is a FAIL.
**Cleanup**: None (read-only request; seeded store resets automatically on next test run)

---

### TC-API-02 — Pagination slicing

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-01, REQ-F-02 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; store seeded with 4 books |
| **Test data** | `page=2`, `limit=2` |

**Steps**
1. Send `GET http://localhost:3000/books?page=2&limit=2`
2. Inspect status, `data`, `total`, `page`, `limit`.

**Expected result**
- Status: `200 OK`
- `total` = 4
- `page` = 2
- `limit` = 2
- `data` contains exactly 2 books (books at positions 3 and 4 of insertion order)

**Pass/Fail criteria**: `data.length` must equal 2; `total` must equal 4.
**Cleanup**: None

---

### TC-API-03 — Page beyond last returns empty data

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-01, REQ-F-06 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running; store seeded with 4 books |
| **Test data** | `page=99`, `limit=10` |

**Steps**
1. Send `GET http://localhost:3000/books?page=99&limit=10`
2. Inspect `data` and `total`.

**Expected result**
- Status: `200 OK`
- `data` is an empty array (`[]`)
- `total` = 4 (catalogue total unchanged)

**Pass/Fail criteria**: `data.length` = 0 AND `total` = 4.
**Cleanup**: None

---

### TC-API-04 — Sort by title ascending

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-03 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; store seeded with 4 books |
| **Test data** | `sort=title` |

**Steps**
1. Send `GET http://localhost:3000/books?sort=title`
2. Inspect the `data` array.
3. Extract the `title` field of each element in order.

**Expected result**
- Status: `200 OK`
- Titles in order: `Accelerate`, `Designing Data-Intensive Applications`, `Refactoring`, `The Pragmatic Programmer` (alphabetical ascending)

**Pass/Fail criteria**: Any other order is a FAIL.
**Cleanup**: None

---

### TC-API-05 — Sort by author ascending

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-03 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running; store seeded with 4 books |
| **Test data** | `sort=author` |

**Steps**
1. Send `GET http://localhost:3000/books?sort=author`
2. Extract the `author` field from each element.

**Expected result**
- Authors in order: `Andrew Hunt`, `Martin Fowler`, `Martin Kleppmann`, `Nicole Forsgren`

**Pass/Fail criteria**: Ascending alphabetical order by `author`.
**Cleanup**: None

---

### TC-API-06 — Sort by year ascending

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-03, REQ-F-04 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running; store seeded with 4 books |
| **Test data** | `sort=year` |

**Steps**
1. Send `GET http://localhost:3000/books?sort=year`
2. Extract the `year` field from each element.

**Expected result**
- Years in order: `1999, 1999, 2017, 2018`

**Pass/Fail criteria**: Ascending numeric order by `year`.
**Cleanup**: None

---

### TC-API-07 — Sort by year descending

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-04 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; store seeded with 4 books |
| **Test data** | `sort=year`, `order=desc` |

**Steps**
1. Send `GET http://localhost:3000/books?sort=year&order=desc`
2. Extract the `year` field from each element.

**Expected result**
- First book year: `2018`; last book year: `1999`
- Years in order: `2018, 2017, 1999, 1999`

**Pass/Fail criteria**: Descending order. Any ascending order is a FAIL.
**Cleanup**: None

---

### TC-API-08 — Invalid sort field returns 400

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-F-07 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `sort=isbn` |

**Steps**
1. Send `GET http://localhost:3000/books?sort=isbn`
2. Inspect status and body.

**Expected result**
- Status: `400 Bad Request`
- Body: JSON object with an `error` field containing a description of the invalid parameter

**Pass/Fail criteria**: Status must be 400. Absence of an `error` field or a 200 response is a FAIL.
**Cleanup**: None

---

### TC-API-09 — page=0 returns 400

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-F-07 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `page=0` |

**Steps**
1. Send `GET http://localhost:3000/books?page=0`
2. Inspect status and body.

**Expected result**
- Status: `400 Bad Request`
- Body contains `error` field

**Pass/Fail criteria**: 400 status required.
**Cleanup**: None

---

### TC-API-10 — limit=-1 returns 400

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-F-07 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running |
| **Test data** | `limit=-1` |

**Steps**
1. Send `GET http://localhost:3000/books?limit=-1`
2. Inspect status and body.

**Expected result**
- Status: `400 Bad Request`
- Body contains `error` field

**Pass/Fail criteria**: 400 status required.
**Cleanup**: None

---

### TC-API-11 — Existing endpoints unaffected

| Field | Value |
|-------|-------|
| **Traces to** | REQ-NF-01 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running; store seeded |
| **Test data** | Standard requests to other endpoints |

**Steps**
1. Send `GET http://localhost:3000/books/1` — confirm 200 with a single book object.
2. Send `POST http://localhost:3000/books` body `{"title":"Test","author":"Tester"}` — confirm 201.
3. Send `GET http://localhost:3000/health` — confirm 200 with `status: ok`.

**Expected result**
- All three requests return their expected status codes and response shapes, unchanged from before this story.

**Pass/Fail criteria**: Any change to pre-existing endpoint behaviour is a FAIL.
**Cleanup**: None (in-memory store; server restart resets seed)
