# API Test Steps — Story 2.1: Add GET /books/random endpoint

**Purpose**: verify the `GET /books/random` contract: status codes, body shape, error path and route isolation from `GET /books/:id`.
**Scope**: AC-1, AC-2, AC-3, AC-4. Black-box; derived from stories.md and architecture.md Section 5.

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

### TC-API-01 — Random book returned with the full book shape
| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-F-07, REQ-F-08 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Freshly started local instance (4 seeded books) |
| **Test data** | none |

**Steps**
1. Send `GET http://localhost:3000/books` and save the response body (the list of 4 books).
2. Send `GET http://localhost:3000/books/random` with no headers or body.
3. Record the status code, the `Content-Type` header and the body.

**Expected result**
- Status `200`.
- `Content-Type` starts with `application/json`.
- The body is a single JSON object (not an array) with exactly the fields `id`, `title`, `author`, `year`, `available`.
- The body is identical to one of the 4 objects saved in step 1.

**Pass/Fail criteria**: PASS only if all four expectations hold.
**Cleanup**: none

### TC-API-02 — Every book can be picked
| Field | Value |
|-------|-------|
| **Traces to** | AC-2 / REQ-F-09 |
| **Type** | API |
| **Priority** | P2 |
| **Preconditions** | Freshly started local instance (4 seeded books) |
| **Test data** | none |

**Steps**
1. Send `GET http://localhost:3000/books/random` 40 times (for example `for i in $(seq 40); do curl -s localhost:3000/books/random; echo; done`).
2. Note the `id` of each response.

**Expected result**
- Every response has status `200`.
- Each of the ids 1, 2, 3 and 4 appears at least once. (With a uniform pick, the chance that a given id is missing from 40 draws is about 1 in 100,000.)
- No id outside 1 to 4 appears.

**Pass/Fail criteria**: PASS if all 4 ids appear and no other id does. If one id is missing, repeat once; a second miss is a FAIL.
**Cleanup**: none

### TC-API-03 — Empty shelf returns 404 with a fixed message
| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-F-10, REQ-NF-08 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | A local instance with **no books**. The API has no delete endpoint, so start an unseeded instance: architecture.md Section 2 documents that `src/server.js` seeds the store and `createApp()` builds the app. From the repo root run `node -e "require('./src/app').createApp().listen(3001)"`. TO CONFIRM: dev team to confirm this is the supported way to get an empty store locally. |
| **Test data** | none |

**Steps**
1. Send `GET http://localhost:3001/books` and confirm the body is `[]`.
2. Send `GET http://localhost:3001/books/random`.
3. Record status, `Content-Type` and body.

**Expected result**
- Status `404`.
- `Content-Type` starts with `application/json`.
- Body is exactly `{"error":"No books"}`, with no other field and no stack trace.

**Pass/Fail criteria**: PASS only if status and body match exactly.
**Cleanup**: stop the port-3001 process (Ctrl+C).

### TC-API-04 — The random route is not treated as a book id
| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-11 |
| **Type** | API |
| **Priority** | P1 |
| **Preconditions** | Freshly started local instance (4 seeded books) |
| **Test data** | none |

**Steps**
1. Send `GET http://localhost:3000/books/random`.
2. Send `GET http://localhost:3000/books/1`.
3. Send `GET http://localhost:3000/books/999`.

**Expected result**
- Step 1: status `200` and a book body, never `{"error":"Book not found"}`.
- Step 2: status `200`, body has `"id": 1`.
- Step 3: status `404`, body `{"error":"Book not found"}` (unchanged existing behaviour).

**Pass/Fail criteria**: PASS only if all three responses match.
**Cleanup**: none

### TC-API-05 — Unsupported method on the random route
| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-11 (negative) |
| **Type** | API |
| **Priority** | P3 |
| **Preconditions** | Freshly started local instance |
| **Test data** | `{"title":"x","author":"y"}` |

**Steps**
1. Send `POST http://localhost:3000/books/random` with the test data as JSON.
2. Send `GET http://localhost:3000/books`.

**Expected result**
- Step 1 does not return a book and does not create one (Express default `404` for an unknown route).
- Step 2 still lists exactly 4 books.

**Pass/Fail criteria**: PASS if no book is created and step 1 is not a `2xx`.
**Cleanup**: restart the instance if a book was created.
