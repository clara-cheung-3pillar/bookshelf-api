# Security Test Steps — Story 2.2: Return 404 when there is no oldest book

**Purpose**: Security Baseline error handling: nothing internal in error responses.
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

### TC-SEC-01 — 404 body holds only the error field

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-08 (Security Baseline: error handling) |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Empty shelf |

**Steps**
1. `GET http://localhost:3000/books/oldest`
2. Inspect body and headers

**Expected result**
- Body has exactly one key, `error`
- No stack trace, file path, exception name or framework version in body or headers

**Pass/Fail criteria**: PASS if only the error message is exposed; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-SEC-02 — Negative: unexpected input does not leak detail on the 404 path

| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-08 |
| **Type** | Security |
| **Priority** | P3 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Query `?id=1%27%20OR%201=1`; query `?year=<script>alert(1)</script>` (URL-encoded) |

**Steps**
1. `GET http://localhost:3000/books/oldest?id=1%27%20OR%201=1`
2. `GET http://localhost:3000/books/oldest?year=%3Cscript%3Ealert(1)%3C%2Fscript%3E`

**Expected result**
- First: `404` `{"error":"No books found"}`
- Second: `404` `{"error":"No books found"}`; the script text is not echoed back

**Pass/Fail criteria**: PASS if neither response leaks internals; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).
