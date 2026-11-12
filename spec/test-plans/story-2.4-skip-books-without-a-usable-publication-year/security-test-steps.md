# Security Test Steps — Story 2.4: Skip books without a usable publication year

**Purpose**: Security Baseline input and error handling for odd year values stored through POST /books.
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

### TC-SEC-01 — Hostile year values never crash or leak

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-11, REQ-NF-08 (Security Baseline: input handling, error handling) |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add, one each: `"year": {"$lt": 0}`, `"year": [1500]`, `"year": true`, `"year": "1500; DROP TABLE books"`, `"year": 1e309`; then "Real" / "B" / 2001 |

**Steps**
1. Add the hostile books (note each response) and then "Real"
2. `GET http://localhost:3000/books/oldest`
3. `GET http://localhost:3000/health`

**Expected result**
- Oldest: `200` with "Real" (no hostile book chosen)
- No `500`, no stack trace or file path in any response
- `/health` still returns `200`

**Pass/Fail criteria**: PASS if the service keeps working and exposes nothing; FAIL on a 5xx, a leak, or a hostile book being returned
**Cleanup**: Stop the server (the in-memory store resets on restart).
