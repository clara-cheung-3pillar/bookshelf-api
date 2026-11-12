# Integration Test Steps — Story 2.1: Return the oldest book

**Purpose**: The boundary between the endpoint and the shared store: books added and loans made elsewhere show through.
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

### TC-INT-01 — Books added through POST /books are considered

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-09 |
| **Type** | Integration |
| **Priority** | P1 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | New book "First Folio" / "W. Shakespeare" / 1623 |

**Steps**
1. Send `GET http://localhost:3000/books/oldest` and note the result
2. `POST http://localhost:3000/books` with the new book; note its `id`
3. Send `GET http://localhost:3000/books/oldest` again

**Expected result**
- Step 1: a seeded book (not "First Folio")
- Step 2: `201` with the new book
- Step 3: `200` with the new book's `id`, `year` 1623

**Pass/Fail criteria**: PASS if the newly added book becomes the oldest; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-INT-02 — Loan state shows through; reading changes nothing

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-08 |
| **Type** | Integration |
| **Priority** | P2 |
| **Preconditions** | As TC-API-01 |
| **Test data** | Controlled shelf: (1) "Book A" / "Author A" / 2017, (2) "Book B" / "Author B" / 1990, (3) "Book C" / "Author C" / 2018; borrower "sam" |

**Steps**
1. `POST http://localhost:3000/books/2/loans` with body `{"borrower": "sam"}`
2. Send `GET http://localhost:3000/books/oldest` twice
3. Send `GET http://localhost:3000/books`

**Expected result**
- Loan: `201`
- Both oldest responses identical: `id` 2 with `available` false
- `GET /books` lists the same 3 books; only book 2 has `available` false

**Pass/Fail criteria**: PASS if the endpoint reflects the loan and alters nothing; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).
