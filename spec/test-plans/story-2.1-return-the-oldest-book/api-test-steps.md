# API Test Steps — Story 2.1: Return the oldest book

**Purpose**: Contract-visible behaviour of the new endpoint: status, shape, choice, route isolation, ignored input.
**Scope**: Story 2.1 acceptance criteria only; black-box, derived from spec/plans/stories.md and spec/plans/requirements.md. No application source was read.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `helix-work/add-get-books-oldest` (this cycle's integration branch) |
| This story's PR | The `[STORY]` PR for Story 2.1 — must be MERGED into `helix-work/add-get-books-oldest` before execution (not raised yet at authoring time) |
| Confirm the story is in the build | `git log --oneline \| grep "2.1"` |
| How to build & run it | **Follow the project's own build docs** (README). This plan does not restate them. |
| Local base URL / port | `http://localhost:3000` (the server listens on `PORT`, default 3000 — spec/plans/atlas-deep-dive.md) |
| Local services that must be up | none (in-memory store, no database) |
| Test data / accounts to seed | See **Starting states** below. No accounts (the API has no authentication). |

### Starting states
- **Seeded shelf** — start the server the normal way (README). It seeds 4 books at startup; `GET http://localhost:3000/books` shows them. Every restart resets to this state.
- **Empty shelf** — start the app without the startup seed, from the repository root:
  `node -e "require('./src/app').createApp().listen(process.env.PORT || 3000)"`
  (`createApp()` and the startup seed are documented in spec/plans/atlas-deep-dive.md.)
  TO CONFIRM: the dev team agrees this is the supported way to run against an empty store; the API has no endpoint that deletes books.
- **Controlled shelf** — start from an empty shelf, then add each listed book in the order given with `POST http://localhost:3000/books` and a JSON body `{"title": ..., "author": ..., "year": ...}` (`Content-Type: application/json`). Ids are assigned 1, 2, 3, ... in that order; check each `201` response's `id`. To send "no year", leave the `year` key out of the body.

> If the build or local run fails, that is a **blocker on the dev team** — report it and do not log
> functional failures against a system that never started.

---

### TC-API-01 — Oldest book returned as one book object

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-07, REQ-F-08 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally with the controlled shelf below |
| **Test data** | Controlled shelf: (1) "Book A" / "Author A" / 2017, (2) "Book B" / "Author B" / 1990, (3) "Book C" / "Author C" / 2018 |

**Steps**
1. Send `GET http://localhost:3000/books/oldest` with no body and no extra headers
2. Record the status code, the `Content-Type` header and the body

**Expected result**
- Status `200`
- `Content-Type` starts with `application/json`
- Body is a single JSON object (not an array) with exactly the keys `id`, `title`, `author`, `year`, `available`

**Pass/Fail criteria**: PASS if all three expectations hold; anything else is a FAIL
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-02 — Same shape as GET /books/:id

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-08 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | As TC-API-01 |
| **Test data** | Controlled shelf: (1) "Book A" / "Author A" / 2017, (2) "Book B" / "Author B" / 1990, (3) "Book C" / "Author C" / 2018 |

**Steps**
1. Send `GET http://localhost:3000/books/oldest` and note the returned `id`
2. Send `GET http://localhost:3000/books/<that id>`
3. Compare the two bodies field by field

**Expected result**
- Both bodies have the same keys and the same values

**Pass/Fail criteria**: PASS if the two bodies are identical; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-03 — Smallest year wins

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-09 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | As TC-API-01 |
| **Test data** | Controlled shelf: (1) "Book A" / "Author A" / 2017, (2) "Book B" / "Author B" / 1990, (3) "Book C" / "Author C" / 2018 |

**Steps**
1. Send `GET http://localhost:3000/books/oldest`

**Expected result**
- Status `200`
- Body has `id` 2, `title` "Book B", `year` 1990

**Pass/Fail criteria**: PASS if book 2 is returned; FAIL if any other book is returned
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-04 — Boundary: oldest book added last, and a single-book shelf

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-09 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Run A — controlled shelf: (1) "New" / "X" / 2020, (2) "Mid" / "Y" / 2000, (3) "Ancient" / "Z" / 1605. Run B — restart empty, add only (1) "Solo" / "S" / 2024 |

**Steps**
1. Run A: add the three books in order
2. Send `GET http://localhost:3000/books/oldest`
3. Restart with an empty shelf; Run B: add the single book
4. Send `GET http://localhost:3000/books/oldest`

**Expected result**
- Run A: `200`, body `id` 3, `title` "Ancient", `year` 1605
- Run B: `200`, body `id` 1, `title` "Solo"

**Pass/Fail criteria**: PASS if both runs return the stated book; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-05 — "oldest" is not read as a book id

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-07 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | Seeded shelf |

**Steps**
1. Send `GET http://localhost:3000/books/oldest`

**Expected result**
- Status `200` (never `404`)
- Body has no `error` key and is not `{"error":"Book not found"}`

**Pass/Fail criteria**: PASS if a book is returned; FAIL on any 404 or error body
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-06 — Numeric id lookups unaffected; unknown ids still 404

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-06 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | Seeded shelf; ids 3 and 999 |

**Steps**
1. Send `GET http://localhost:3000/books/3`
2. Send `GET http://localhost:3000/books/999`
3. Send `GET http://localhost:3000/books/oldestx`

**Expected result**
- `/books/3`: `200` with the book whose `id` is 3
- `/books/999`: `404` with `{"error":"Book not found"}`
- `/books/oldestx`: `404` with `{"error":"Book not found"}` (only the exact path `/books/oldest` is the new endpoint)

**Pass/Fail criteria**: PASS if all three responses match; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-07 — Query parameters and request bodies are ignored

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-08 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | As TC-API-01 |
| **Test data** | Controlled shelf: (1) "Book A" / "Author A" / 2017, (2) "Book B" / "Author B" / 1990, (3) "Book C" / "Author C" / 2018; query `?year=2018&author=Author%20C`; body `{"year": 2018}` |

**Steps**
1. Send `GET http://localhost:3000/books/oldest?year=2018&author=Author%20C`
2. Send `GET http://localhost:3000/books/oldest` with header `Content-Type: application/json` and body `{"year": 2018}`

**Expected result**
- Both: `200` with body `id` 2 (the same book as with no input)

**Pass/Fail criteria**: PASS if input never changes the result; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-08 — README lists the new endpoint

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-07 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | Integration branch checked out |
| **Test data** | README.md endpoint table |

**Steps**
1. Open README.md
2. Find the endpoints table

**Expected result**
- A row for `GET` `/books/oldest` describing that it returns the book with the earliest publication year

**Pass/Fail criteria**: PASS if the row is present and accurate; FAIL otherwise
**Cleanup**: None

---

### TC-API-09 — Automated suite covers the 200 case and passes

| Field | Value |
|-------|-------|
| **Traces to** | AC-5 / REQ-F-13, REQ-NF-05 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | From the repository root on the integration branch, with dependencies installed per the README |
| **Test data** | none |

**Steps**
1. Run `npm test`
2. Read the list of reported tests and the summary

**Expected result**
- Tests for GET /books/oldest returning 200 with the book shape and the smallest-year choice are listed and pass
- Summary shows 0 failures and 0 skipped/todo tests; exit code 0

**Pass/Fail criteria**: PASS if the tests are present and green with nothing skipped; FAIL otherwise
**Cleanup**: None
