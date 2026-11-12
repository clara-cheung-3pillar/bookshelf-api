# API Test Steps — Story 2.4: Skip books without a usable publication year

**Purpose**: The skip-unusable-years rule as seen through POST /books and GET /books/oldest.
**Scope**: Story 2.4 acceptance criteria only; black-box, derived from spec/plans/stories.md and spec/plans/requirements.md. No application source was read.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `helix-work/add-get-books-oldest` (this cycle's integration branch) |
| This story's PR | The `[STORY]` PR for Story 2.4 — must be MERGED into `helix-work/add-get-books-oldest` before execution (not raised yet at authoring time) |
| Confirm the story is in the build | `git log --oneline \| grep "2.4"` |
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

### TC-API-01 — Book with no year is skipped

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Odd" / "A" with no `year` key in the body, (2) "Real" / "B" / 2001 |

**Steps**
1. Add the books in order; confirm `201` for both
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "Real", `year` 2001

**Pass/Fail criteria**: PASS if "Real" is returned; FAIL if "Odd" is returned or any error
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-02 — Book with a null year is skipped

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Odd" / "A" with `"year": null`, (2) "Real" / "B" / 2001 |

**Steps**
1. Add the books in order; confirm `201` for both
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "Real", `year` 2001

**Pass/Fail criteria**: PASS if "Real" is returned; FAIL if "Odd" is returned or any error
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-03 — Book with a year sent as text is skipped

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Odd" / "A" with `"year": "1999"` (a string), (2) "Real" / "B" / 2001 |

**Steps**
1. Add the books in order; confirm `201` for both
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "Real", `year` 2001

**Pass/Fail criteria**: PASS if "Real" is returned; FAIL if "Odd" is returned or any error
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-04 — Book with a fractional year is skipped

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: (1) "Odd" / "A" with `"year": 1999.5`, (2) "Real" / "B" / 2001 |

**Steps**
1. Add the books in order; confirm `201` for both
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "Real", `year` 2001

**Pass/Fail criteria**: PASS if "Real" is returned; FAIL if "Odd" is returned or any error
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-05 — Mixed shelf: oldest integer year wins

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11, REQ-F-09 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add in order: "Text Year" / "A" / `"1200"`, "Classic" / "B" / 1813, "No Year" / "C" (no year), "Recent" / "D" / 2020 |

**Steps**
1. Add the books
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "Classic", `year` 1813

**Pass/Fail criteria**: PASS if "Classic" is returned; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-06 — Boundary: negative and zero integer years count

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11 |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: "Zero" / "A" / 0, "BCE" / "B" / -300, "Recent" / "C" / 2020 |

**Steps**
1. Add the books
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "BCE", `year` -300

**Pass/Fail criteria**: PASS if "BCE" is returned; FAIL otherwise. TO CONFIRM: product owner accepts zero/negative integers as usable years (REQ-F-11 only requires an integer)
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-07 — No usable year anywhere: no book is found

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-11, REQ-F-12 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf. The 404 wording comes from Story 2.2; if 2.2 is not merged yet, only check that no book is returned and mark the message check Blocked. |
| **Test data** | Add: "Odd One" / "A" (no year), "Odd Two" / "B" / `"1999"` |

**Steps**
1. Add both books
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- No book is returned
- With Story 2.2 merged: `404` and body exactly `{"error":"No books found"}`

**Pass/Fail criteria**: PASS if no book is returned (and, with 2.2 merged, the exact 404); FAIL if either odd book is returned
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-08 — Negative: one usable book among unusable ones is found

| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-11 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add: "Odd One" (no year), "Odd Two" / `"1999"`, "Only Real" / "C" / 2015 |

**Steps**
1. Add the books
2. `GET http://localhost:3000/books/oldest`

**Expected result**
- `200`, body `title` "Only Real"

**Pass/Fail criteria**: PASS if "Only Real" is returned; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-API-09 — Automated suite covers skipped years and passes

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
- Tests for missing, null, text and fractional years and for a shelf with no usable year are listed and pass
- 0 failures, 0 skipped/todo; exit code 0

**Pass/Fail criteria**: PASS if present and green; FAIL otherwise
**Cleanup**: None
