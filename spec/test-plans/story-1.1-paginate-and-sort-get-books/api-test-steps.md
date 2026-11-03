# API Test Steps — Story 1.1: Paginate and sort GET /books

> Manual HTTP-level tests. Execute against `http://localhost:3000` after merging the story PR into the epic branch.

---

## Preconditions

1. Epic branch checked out and up to date.
2. `npm install` run.
3. `npm start` running (server on port 3000).
4. Store is seeded with 4 books at startup: Designing Data-Intensive Applications (Martin Kleppmann, 2017), The Pragmatic Programmer (Andrew Hunt, 1999), Refactoring (Martin Fowler, 1999), Accelerate (Nicole Forsgren, 2018).

---

## TC-API-01 — Default response returns an object, not an array

**Traces to**: AC-1 (REQ-F-05)

**Steps**:
1. Send `GET http://localhost:3000/books`
2. Inspect the response body.

**Expected**:
- HTTP status: `200 OK`
- Response body is a JSON **object** (not an array)
- Body has keys: `total`, `page`, `limit`, `data`

---

## TC-API-02 — Default values applied when no query params

**Traces to**: AC-1 (REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05)

**Steps**:
1. Send `GET http://localhost:3000/books` (no query string)
2. Parse the JSON response.

**Expected**:
- `total` = 4
- `page` = 1
- `limit` = 20
- `data` is an array of 4 books (all seeded books)
- `data` is ordered by `title` ascending (case-insensitive):
  1. Accelerate
  2. Designing Data-Intensive Applications
  3. Refactoring
  4. The Pragmatic Programmer

---

## TC-API-03 — Pagination: first page of 2

**Traces to**: AC-2 (REQ-F-01, REQ-F-02, REQ-F-05)

**Steps**:
1. Send `GET http://localhost:3000/books?page=1&limit=2`

**Expected**:
- HTTP 200
- `total` = 4
- `page` = 1
- `limit` = 2
- `data` contains exactly 2 books (books 1 and 2 of 4 when sorted by title asc: Accelerate, Designing Data-Intensive Applications)

---

## TC-API-04 — Pagination: second page of 2

**Traces to**: AC-2 (REQ-F-01, REQ-F-02, REQ-F-05)

**Steps**:
1. Send `GET http://localhost:3000/books?page=2&limit=2`

**Expected**:
- HTTP 200
- `total` = 4
- `page` = 2
- `limit` = 2
- `data` contains exactly 2 books (books 3 and 4: Refactoring, The Pragmatic Programmer)

---

## TC-API-05 — Sort by author ascending

**Traces to**: AC-3 (REQ-F-03, REQ-F-04, REQ-F-06)

**Steps**:
1. Send `GET http://localhost:3000/books?sort=author&order=asc`

**Expected**:
- HTTP 200
- `data` ordered by author ascending (case-insensitive):
  1. Andrew Hunt
  2. Martin Fowler
  3. Martin Kleppmann
  4. Nicole Forsgren

---

## TC-API-06 — Sort by year descending

**Traces to**: AC-3 (REQ-F-03, REQ-F-04, REQ-F-06)

**Steps**:
1. Send `GET http://localhost:3000/books?sort=year&order=desc`

**Expected**:
- HTTP 200
- `data` ordered by year descending:
  1. 2018 (Accelerate)
  2. 2017 (Designing Data-Intensive Applications)
  3. 1999 (The Pragmatic Programmer or Refactoring — same year; order between them is stable but either is acceptable)
  4. 1999 (the other 1999 book)

---

## TC-API-07 — Sort by title descending

**Traces to**: AC-3 (REQ-F-03, REQ-F-04, REQ-F-06)

**Steps**:
1. Send `GET http://localhost:3000/books?sort=title&order=desc`

**Expected**:
- HTTP 200
- `data` ordered by title descending (case-insensitive):
  1. The Pragmatic Programmer
  2. Refactoring
  3. Designing Data-Intensive Applications
  4. Accelerate

---

## TC-API-08 — Out-of-range page returns empty data

**Traces to**: AC-4 (REQ-F-07)

**Steps**:
1. Send `GET http://localhost:3000/books?page=999`

**Expected**:
- HTTP 200 (not 404)
- `total` = 4
- `page` = 999
- `limit` = 20 (default)
- `data` = `[]` (empty array)

---

## TC-API-09 — Invalid sort value returns 400

**Traces to**: AC-5 (REQ-F-08)

**Steps**:
1. Send `GET http://localhost:3000/books?sort=invalid`

**Expected**:
- HTTP 400
- Response body: `{ "error": "..." }` with a descriptive message mentioning the invalid sort value

---

## TC-API-10 — Invalid order value returns 400

**Traces to**: AC-5 (REQ-F-08)

**Steps**:
1. Send `GET http://localhost:3000/books?order=sideways`

**Expected**:
- HTTP 400
- Response body: `{ "error": "..." }` with a descriptive message

---

## TC-API-11 — Non-integer page returns 400

**Traces to**: AC-5 (REQ-F-08)

**Steps**:
1. Send `GET http://localhost:3000/books?page=abc`

**Expected**:
- HTTP 400
- Response body: `{ "error": "..." }`

---

## TC-API-12 — limit=0 returns 400

**Traces to**: AC-5 (REQ-F-08)

**Steps**:
1. Send `GET http://localhost:3000/books?limit=0`

**Expected**:
- HTTP 400
- Response body: `{ "error": "..." }`

---

## TC-API-13 — limit=51 returns 400

**Traces to**: AC-5 (REQ-F-08)

**Steps**:
1. Send `GET http://localhost:3000/books?limit=51`

**Expected**:
- HTTP 400
- Response body: `{ "error": "..." }` (limit must be 1–50)
