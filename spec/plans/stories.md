EPIC TICKET: none (no Parent Epic recorded)

# Stories — bookshelf-api

> **Existing-system context derived locally; Atlas was not consulted.**

## Current Cycle — Add GET /books/oldest

Branch: helix-work/add-get-books-oldest · Tracker: LOCAL · AIRE v1.0 · Requirements: spec/plans/requirements.md (Current Cycle)

---

### Story 2.1: Return the oldest book

**As a** developer integrating with bookshelf-api,
**I want** `GET /books/oldest` to return the book with the earliest publication year,
**So that** I can show the oldest book on the shelf without fetching and sorting the whole list myself.

**Persona**: API Consumer
**Requires**: none
**Covers**: REQ-F-07, REQ-F-08, REQ-F-09, REQ-F-13, REQ-NF-05, REQ-NF-06, REQ-NF-07, REQ-NF-08

#### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | `GET /books/oldest` returns HTTP `200` with one book as a JSON object holding `id`, `title`, `author`, `year` and `available` — the same shape `GET /books/:id` returns. *(REQ-F-07, REQ-F-08)* |
| AC-2 | The returned book is the one with the smallest integer `year` in the store: with books from 2017, 1990 and 2018, it returns the 1990 book. *(REQ-F-09)* |
| AC-3 | `/books/oldest` is never handled by `GET /books/:id` (no "Book not found" for the word `oldest`), `GET /books/:id` still returns a book by numeric id, and the existing test suite still passes. *(REQ-F-07, REQ-NF-06)* |
| AC-4 | The selection is a read-only function in `src/store.js` used by a route in `src/app.js`; the endpoint reads no input, changes no data, returns only the book's own fields, and the README endpoint table lists it. *(REQ-NF-07, REQ-NF-08)* |
| AC-5 | Unit tests in `test/`, using `node:test` and `node:assert` with no new dependencies, assert AC-1 and AC-2 (the 200 case). *(REQ-F-13, REQ-NF-05)* |

---

### Story 2.2: Return 404 when there is no oldest book

**As a** developer integrating with bookshelf-api,
**I want** `GET /books/oldest` to answer with a clear 404 error when there is no book to return,
**So that** my client can tell "no books" apart from a server fault and show a sensible message.

**Persona**: API Consumer
**Requires**: 2.1
**Covers**: REQ-F-12, REQ-F-13, REQ-NF-05, REQ-NF-08

#### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | When the store holds no books, `GET /books/oldest` returns HTTP `404` with the JSON body exactly `{ "error": "No books found" }`. *(REQ-F-12)* |
| AC-2 | The endpoint returns that same 404 whenever the store's oldest-book lookup finds no book (returns `null`) — an empty store now, and a store whose books all lack a usable year once Story 2.4 is merged. This AC owns the seam between REQ-F-11 and REQ-F-12. *(REQ-F-12)* |
| AC-3 | The 404 body holds only the `error` field: no stack trace, no internal detail. *(REQ-NF-08)* |
| AC-4 | A unit test in `test/` (`node:test`, `node:assert`) empties the store and asserts AC-1 and AC-3 (the 404 case). *(REQ-F-13, REQ-NF-05)* |

---

### Story 2.3: Break ties on the earliest year by lowest id

**As a** developer integrating with bookshelf-api,
**I want** the same book back every time when several books share the earliest year,
**So that** what my client shows does not change from one call to the next.

**Persona**: API Consumer
**Requires**: 2.1
**Covers**: REQ-F-10, REQ-F-13, REQ-NF-05

#### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | When two or more books share the earliest integer year, `GET /books/oldest` returns the one with the lowest `id`, whatever order the books were stored in. *(REQ-F-10)* |
| AC-2 | With the seed data (two 1999 books, ids 2 and 3), the endpoint returns id 2, "The Pragmatic Programmer". *(REQ-F-10)* |
| AC-3 | Unit tests in `test/` (`node:test`, `node:assert`) assert AC-1 and AC-2. *(REQ-F-13, REQ-NF-05)* |

---

### Story 2.4: Skip books without a usable publication year

**As a** developer integrating with bookshelf-api,
**I want** books with a missing or malformed year left out when the oldest book is chosen,
**So that** a book added without a proper year never shows up as "the oldest" by accident.

**Persona**: API Consumer
**Requires**: 2.1
**Covers**: REQ-F-11, REQ-F-12, REQ-F-13, REQ-NF-05

#### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | Books whose `year` is missing, `null`, or not an integer (for example `"1999"` or `1999.5`) are ignored when choosing the oldest book; the oldest book with an integer year is returned instead. *(REQ-F-11)* |
| AC-2 | When books exist but none has an integer year, the store's oldest-book lookup returns `null`, which the endpoint turns into the 404 of Story 2.2 AC-2. *(REQ-F-11, REQ-F-12)* |
| AC-3 | Unit tests in `test/` (`node:test`, `node:assert`) assert AC-1 and AC-2. *(REQ-F-13, REQ-NF-05)* |

---

### Requirements Coverage Matrix

| REQ-ID | Requirement (short) | Covering stories | Status |
|---|---|---|---|
| REQ-F-07 | Expose GET /books/oldest, not shadowed by /books/:id | 2.1 AC-1, AC-3 | Full |
| REQ-F-08 | 200 with one book, same shape as /books/:id | 2.1 AC-1 | Full |
| REQ-F-09 | Smallest integer year wins | 2.1 AC-2 | Full |
| REQ-F-10 | Tie-break by lowest id | 2.3 AC-1, AC-2 | Full |
| REQ-F-11 | Ignore missing / non-integer years | 2.4 AC-1, AC-2 | Full |
| REQ-F-12 | 404 `{ "error": "No books found" }` when no book qualifies | 2.2 AC-1, AC-2 (owns the seam); 2.4 AC-2 | Full |
| REQ-F-13 | Unit tests for 200 and 404 (plus tie-break and ignored years) | 2.1 AC-5, 2.2 AC-4, 2.3 AC-3, 2.4 AC-3 | Full |
| REQ-NF-05 | node:test in test/, no new deps | 2.1 AC-5, 2.2 AC-4, 2.3 AC-3, 2.4 AC-3 | Full |
| REQ-NF-06 | Existing routes unchanged, suite passes | 2.1 AC-3 | Full |
| REQ-NF-07 | Small: store function + route, README updated | 2.1 AC-4 | Full |
| REQ-NF-08 | Read-only, no input, no internal detail in errors | 2.1 AC-4, 2.2 AC-3 | Full |

**Coverage check**: 11/11 REQ-IDs fully covered by story ACs.

**Granularity check**: the plan's 2.3 "Break ties by id and skip books with no usable year" had "and" in its title and two separate rules, so it was split along the Rules axis into 2.3 (tie-break) and 2.4 (unusable years). Result: 4 stories, at most 5 ACs each, one scenario class each, no conjunctions in titles. Justified exception: 2.1 touches the route (`src/app.js`) and the store (`src/store.js`); splitting them would leave a story with no observable value, which INVEST forbids, and this two-file app has no separate service layer.

---


## Previous Cycle — Health Endpoint (epic/health-endpoint, merged in PR #2)

> Kept for ID continuity; this cycle was not archived.

> **Existing-system context derived locally; Atlas was not consulted.**

---

### Story 1.1 — Add GET /health endpoint

**As a** developer or service operator,
**I want** a `GET /health` endpoint on bookshelf-api,
**So that** I can confirm the service is alive and inspect its uptime and book count without touching data endpoints.

**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05, REQ-F-06, REQ-NF-01, REQ-NF-02, REQ-NF-03, REQ-NF-04

**Persona**: Developer / Service Operator

#### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | `GET /health` returns HTTP `200 OK`. *(covers REQ-F-01, REQ-F-02)* |
| AC-2 | The response body is a JSON object containing `status: "ok"`. *(covers REQ-F-03)* |
| AC-3 | The response body contains `uptimeSeconds` — a finite number ≥ 0. *(covers REQ-F-04)* |
| AC-4 | The response body contains `bookCount` — a non-negative integer equal to the number of books currently in the store. *(covers REQ-F-05)* |
| AC-5 | A test (using `node:test` + `node:assert`, no new deps) asserts AC-1 through AC-4 for the endpoint. *(covers REQ-F-06, REQ-NF-01, REQ-NF-02)* |

#### Notes
- Implementation: a single route added to `src/app.js`; no new source files.
- Uses `process.uptime()` for uptime and `store.listBooks().length` for book count.
- No authentication required (REQ-NF-03).
- Endpoint returns no credentials, PII, or stack traces (REQ-NF-04 — Security Baseline).

---

### Requirements Coverage Matrix (previous cycle)

| REQ-ID | Requirement (short) | Covered by Story | Status |
|---|---|---|---|
| REQ-F-01 | Expose GET /health | 1.1 AC-1 | Fully covered |
| REQ-F-02 | Return HTTP 200 | 1.1 AC-1 | Fully covered |
| REQ-F-03 | Body: status "ok" | 1.1 AC-2 | Fully covered |
| REQ-F-04 | Body: uptimeSeconds (number) | 1.1 AC-3 | Fully covered |
| REQ-F-05 | Body: bookCount (integer) | 1.1 AC-4 | Fully covered |
| REQ-F-06 | Test for all three fields | 1.1 AC-5 | Fully covered |
| REQ-NF-01 | Single route, no new src files | 1.1 AC-5 Notes | Fully covered |
| REQ-NF-02 | node:test + node:assert only | 1.1 AC-5 | Fully covered |
| REQ-NF-03 | No auth required | 1.1 Notes | Fully covered |
| REQ-NF-04 | No sensitive data in response | 1.1 Notes | Fully covered |

**Coverage check**: 10/10 REQ-IDs fully covered by story 1.1 ACs.

**Granularity check**: 1 story, 5 ACs (≤ 5 ceiling), 1 newly-touched layer (route in app.js), single scenario class (happy path — health always succeeds), no conjunction in title. 0 ceiling violations.
