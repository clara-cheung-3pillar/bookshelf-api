# Security Test Steps — Story 2.1: Return the oldest book

**Purpose**: Security Baseline points in scope: data exposure and read-only behaviour.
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

### TC-SEC-01 — Response exposes only the book's own fields

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-08 (Security Baseline: data exposure) |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | Seeded shelf |

**Steps**
1. Send `GET http://localhost:3000/books/oldest`
2. Inspect body and headers

**Expected result**
- Body keys are only `id`, `title`, `author`, `year`, `available`
- No stack trace, file path, environment value or internal identifier in body or headers

**Pass/Fail criteria**: PASS if nothing beyond the five fields is exposed; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).

---

### TC-SEC-02 — Write methods are not accepted on /books/oldest

| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-NF-08 |
| **Type** | Security |
| **Priority** | P3 |
| **Preconditions** | Server running locally with the seeded shelf |
| **Test data** | Methods POST, PUT, DELETE |

**Steps**
1. Send `POST`, `PUT` and `DELETE` to `http://localhost:3000/books/oldest`
2. Send `GET http://localhost:3000/books` afterwards

**Expected result**
- Each write method gets a 4xx (typically `404`); none returns `200`/`201`
- `GET /books` still lists exactly the seeded books

**Pass/Fail criteria**: PASS if no write method succeeds or changes data; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).
