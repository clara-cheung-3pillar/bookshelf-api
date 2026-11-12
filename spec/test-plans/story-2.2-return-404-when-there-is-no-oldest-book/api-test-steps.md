# API Test Steps — Story 2.2: Return 404 when there is no oldest book

**Purpose**: The 404 contract of GET /books/oldest.
**Scope**: Story 2.2 acceptance criteria only; black-box, derived from spec/plans/stories.md and spec/plans/requirements.md. No application source was read.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `helix-work/add-get-books-oldest` (this cycle's integration branch) |
| This story's PR | The `[STORY]` PR for Story 2.2 — must be MERGED into `helix-work/add-get-books-oldest` before execution (not raised yet at authoring time) |
| Confirm the story is in the build | `git log --oneline \| grep "2.2"` |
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

### TC-API-01 — Empty shelf returns 404 with the exact message

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-12 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Empty shelf |

**Steps**
1. `GET http://localhost:3000/books` and confirm `[]`
2. `GET http://localhost:3000/books/oldest`
3. Record status, `Content-Type` and body

**Expected result**
- Status `404`
- `Content-Type` starts with `application/json`
- Body is exactly `{"error":"No books found"}`

**Pass/Fail criteria**: PASS if status and body match exactly; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-02 — Boundary: one book added turns the 404 into a 200

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-12 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | "Solo" / "S" / 2001 |

**Steps**
1. `GET http://localhost:3000/books/oldest` (expect 404)
2. `POST http://localhost:3000/books` with the book
3. `GET http://localhost:3000/books/oldest`

**Expected result**
- First call `404` `{"error":"No books found"}`
- Last call `200` with "Solo"

**Pass/Fail criteria**: PASS if the response flips exactly when a book exists; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-03 — Repeated calls on an empty shelf give the same 404

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-12 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Empty shelf |

**Steps**
1. Send `GET http://localhost:3000/books/oldest` three times

**Expected result**
- All three: `404` with body exactly `{"error":"No books found"}`

**Pass/Fail criteria**: PASS if all three are identical 404s; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-04 — No qualifying book (all years unusable) gives the same 404

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-12, REQ-F-11 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf. Execute only once Story 2.4 is also merged; until then mark Blocked (this is the 2.2/2.4 seam). |
| **Test data** | Add: "No Year" / "A" (no `year` key), "Text Year" / "B" / `"1999"` (a string) |

**Steps**
1. Add both books
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- Status `404`
- Body exactly `{"error":"No books found"}`

**Pass/Fail criteria**: PASS if identical to the empty-shelf 404; FAIL otherwise; BLOCKED if Story 2.4 is not merged
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-05 — Automated suite covers the 404 case and passes

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-13, REQ-NF-05 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | From the repository root on the integration branch, with dependencies installed per the README |
| **Test data** | none |

**Steps**
1. Run `npm test`
2. Read the reported tests and summary

**Expected result**
- A test that empties the store and expects `404` with `{"error":"No books found"}` is listed and passes
- 0 failures, 0 skipped/todo; exit code 0

**Pass/Fail criteria**: PASS if present and green; FAIL otherwise
**Cleanup**: None
