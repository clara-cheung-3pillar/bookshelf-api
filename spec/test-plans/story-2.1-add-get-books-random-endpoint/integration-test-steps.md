# Integration Test Steps — Story 2.1: Add GET /books/random endpoint

**Purpose**: verify the boundary between the HTTP layer (`GET /books/random`) and the in-memory store, as changed by other endpoints (loans, new books).
**Scope**: AC-1, AC-2. Black-box; boundaries taken from architecture.md Section 2.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `helix-work/add-get-books-random` (this cycle's integration branch) |
| This story's PR | Story 2.1 `[STORY]` PR into `helix-work/add-get-books-random`, merged (URL recorded in the Story Tracker once raised) |
| Confirm the story is in the build | `git log --oneline \| grep -i "books/random"` |
| How to build & run it | **Follow the project's own build docs** (README). This plan does not restate them. |
| Local base URL / port | `http://localhost:3000` (default port, from architecture.md Section 8) |
| Local services that must be up | none (in-memory store) |
| Test data / accounts to seed | The 4 books seeded at startup (ids 1 to 4, architecture.md / api-documentation.md). No accounts (no auth). |

> If the build or local run fails, that is a **blocker on the dev team**. Report it and do not log
> functional failures against a system that never started.

---

### TC-INT-01 — A book on loan can still be picked
| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-09 |
| **Type** | Integration |
| **Priority** | P2 |
| **Preconditions** | Freshly started local instance (4 seeded books) |
| **Test data** | borrower `"Alex"` |

**Steps**
1. Send `POST http://localhost:3000/books/3/loans` with body `{"borrower":"Alex"}`; expect `201`.
2. Send `GET http://localhost:3000/books/random` 40 times and keep every response with `"id": 3`.

**Expected result**
- At least one response has `"id": 3`, and those responses show `"available": false`.
- Every response has status `200`.

**Pass/Fail criteria**: PASS if book 3 appears with `available: false`. If it does not appear, repeat step 2 once; a second miss is a FAIL.
**Cleanup**: restart the instance (state is in memory).

### TC-INT-02 — A newly added book joins the random pool
| Field | Value |
|-------|-------|
| **Traces to** | AC-1, AC-2 / REQ-F-08, REQ-F-09 |
| **Type** | Integration |
| **Priority** | P2 |
| **Preconditions** | Freshly started local instance (4 seeded books) |
| **Test data** | `{"title":"Test Book","author":"QA","year":2026}` |

**Steps**
1. Send `POST http://localhost:3000/books` with the test data; expect `201` and note the returned `id` (expected 5).
2. Send `GET http://localhost:3000/books/random` 50 times.

**Expected result**
- The new book (id 5, title "Test Book") appears at least once, with the same fields as the `201` response.
- No response contains an id that `GET /books` does not list.

**Pass/Fail criteria**: PASS if the new book is returned at least once and every body is a listed book.
**Cleanup**: restart the instance.
