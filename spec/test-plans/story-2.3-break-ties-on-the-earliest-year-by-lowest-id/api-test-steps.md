# API Test Steps — Story 2.3: Break ties on the earliest year by lowest id

**Purpose**: The tie-break rule as seen through GET /books/oldest.
**Scope**: Story 2.3 acceptance criteria only; black-box, derived from spec/plans/stories.md and spec/plans/requirements.md. No application source was read.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `helix-work/add-get-books-oldest` (this cycle's integration branch) |
| This story's PR | The `[STORY]` PR for Story 2.3 — must be MERGED into `helix-work/add-get-books-oldest` before execution (not raised yet at authoring time) |
| Confirm the story is in the build | `git log --oneline \| grep "2.3"` |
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

### TC-API-01 — Tie after a later book: first of the tied books wins

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Late" / "A" / 2005, (2) "Twin A" / "B" / 1999, (3) "Twin B" / "C" / 1999 |

**Steps**
1. Add the books in order
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `id` 2, `title` "Twin A"

**Pass/Fail criteria**: PASS if id 2 is returned; FAIL if id 3 or any other
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-02 — Tied books not next to each other

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Early A" / "A" / 1999, (2) "Middle" / "B" / 2010, (3) "Early B" / "C" / 1999 |

**Steps**
1. Add the books in order
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `id` 1, `title` "Early A"

**Pass/Fail criteria**: PASS if id 1 is returned; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-03 — Boundary: every book shares the same year

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: "Same A", "Same B", "Same C", all year 1984 |

**Steps**
1. Add the books in order
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `id` 1, `title` "Same A"

**Pass/Fail criteria**: PASS if id 1 is returned; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-04 — Negative: a tie that is not the earliest year does not matter

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-10, REQ-F-09 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Pair A" / "A" / 2000, (2) "Pair B" / "B" / 2000, (3) "Oldest" / "C" / 1950 |

**Steps**
1. Add the books in order
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `id` 3, `title` "Oldest"

**Pass/Fail criteria**: PASS if id 3 is returned; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-05 — Seed data: The Pragmatic Programmer wins the 1999 tie

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-10 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | Seeded shelf (two 1999 books, ids 2 and 3) |

**Steps**
1. `GET http://localhost:3000/books` and confirm ids 2 and 3 both have year 1999
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `id` 2, `title` "The Pragmatic Programmer", `year` 1999

**Pass/Fail criteria**: PASS if id 2 is returned; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-06 — Stable result across repeated calls and after a loan

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-10 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | Borrower "sam" |

**Steps**
1. `GET http://localhost:3000/books/oldest` five times
2. `POST http://localhost:3000/books/2/loans` with `{"borrower":"sam"}`
3. `GET http://localhost:3000/books/oldest`

**Expected result**
- All five: `id` 2
- After the loan: still `id` 2 (with `available` false); a loan never moves the result to id 3

**Pass/Fail criteria**: PASS if id 2 is returned every time; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-07 — Automated suite covers the tie-break and passes

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-13, REQ-NF-05 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | From the repository root on the integration branch, with dependencies installed per the README |
| **Test data** | none |

**Steps**
1. Run `npm test`
2. Read the reported tests and summary

**Expected result**
- Tests for a tie on the earliest year and for the seed data (id 2) are listed and pass
- 0 failures, 0 skipped/todo; exit code 0

**Pass/Fail criteria**: PASS if present and green; FAIL otherwise
**Cleanup**: None
