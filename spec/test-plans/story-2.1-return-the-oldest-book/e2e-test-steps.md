# E2E Test Steps — Story 2.1: Return the oldest book

**Purpose**: A consumer journey that ends at the oldest book.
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

### TC-E2E-01 — Consumer journey: build a shelf, ask for the oldest, open it

| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / AC-2 / REQ-F-07, REQ-F-08, REQ-F-09 |
| **Type** | E2E |
| **Priority** | P1 |
| **Preconditions** | Server running locally from an empty shelf |
| **Test data** | Add in order: "Dune" / "F. Herbert" / 1965, "Emma" / "J. Austen" / 1815, "Neuromancer" / "W. Gibson" / 1984 |

**Steps**
1. Add the three books
2. `GET http://localhost:3000/books` and confirm 3 books
3. `GET http://localhost:3000/books/oldest`
4. `GET http://localhost:3000/books/<returned id>`

**Expected result**
- Oldest: `200`, `title` "Emma", `year` 1815
- Opening it by id returns the same book

**Pass/Fail criteria**: PASS if the journey completes with "Emma"; FAIL otherwise
**Cleanup**: Stop the server (the in-memory store resets on restart).
