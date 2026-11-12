EPIC TICKET: none (no Parent Epic recorded)

# Stories — bookshelf-api Health Endpoint

> **Existing-system context derived locally; Atlas was not consulted.**

---

## Story 1.1 — Add GET /health endpoint

**As a** developer or service operator,
**I want** a `GET /health` endpoint on bookshelf-api,
**So that** I can confirm the service is alive and inspect its uptime and book count without touching data endpoints.

**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05, REQ-F-06, REQ-NF-01, REQ-NF-02, REQ-NF-03, REQ-NF-04

**Persona**: Developer / Service Operator

### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | `GET /health` returns HTTP `200 OK`. *(covers REQ-F-01, REQ-F-02)* |
| AC-2 | The response body is a JSON object containing `status: "ok"`. *(covers REQ-F-03)* |
| AC-3 | The response body contains `uptimeSeconds` — a finite number ≥ 0. *(covers REQ-F-04)* |
| AC-4 | The response body contains `bookCount` — a non-negative integer equal to the number of books currently in the store. *(covers REQ-F-05)* |
| AC-5 | A test (using `node:test` + `node:assert`, no new deps) asserts AC-1 through AC-4 for the endpoint. *(covers REQ-F-06, REQ-NF-01, REQ-NF-02)* |

### Notes
- Implementation: a single route added to `src/app.js`; no new source files.
- Uses `process.uptime()` for uptime and `store.listBooks().length` for book count.
- No authentication required (REQ-NF-03).
- Endpoint returns no credentials, PII, or stack traces (REQ-NF-04 — Security Baseline).

---

## Requirements Coverage Matrix

| REQ-ID | Requirement (short) | Covered by Story | Status |
|---|---|---|---|
| REQ-F-01 | Expose GET /health | 1.1 AC-1 | Fully covered |
| REQ-F-02 | Return HTTP 200 | 1.1 AC-1 | Fully covered |
| REQ-F-03 | Body: status "ok" | 1.1 AC-2 | Fully covered |
| REQ-F-04 | Body: uptimeSeconds (number) | 1.1 AC-3 | Fully covered |
| REQ-F-05 | Body: bookCount (integer) | 1.1 AC-4 | Fully covered |
| REQ-F-06 | Test for all three fields | 1.1 AC-5 | Fully covered |
| REQ-NF-01 | Single route, no new src files | 1.1 AC-5 Notes | Fully covered |
| REQ-NF-02 | node:test + node:assert only | 1.1 AC-5 | Fully covered |
| REQ-NF-03 | No auth required | 1.1 Notes | Fully covered |
| REQ-NF-04 | No sensitive data in response | 1.1 Notes | Fully covered |

**Coverage check**: 10/10 REQ-IDs fully covered by story 1.1 ACs.

**Granularity check**: 1 story, 5 ACs (≤ 5 ceiling), 1 newly-touched layer (route in app.js), single scenario class (happy path — health always succeeds), no conjunction in title. 0 ceiling violations.

---
---

# Stories — Cycle 2: Random Book Endpoint

> **Existing-system context derived locally; Atlas was not consulted.**
> EPIC TICKET: none (no Parent Epic recorded). Stories are numbered 2.x so they do not collide with cycle 1's story 1.1.

---

## Story 2.1 — Add GET /books/random endpoint

**As an** API consumer of bookshelf-api,
**I want** a `GET /books/random` endpoint that returns one book from the shelf at random,
**So that** I can surface a suggestion ("what should I read next?") without fetching and sampling the whole list myself.

**Covers**: REQ-F-07, REQ-F-08, REQ-F-09, REQ-F-10, REQ-F-11, REQ-F-12, REQ-NF-05, REQ-NF-06, REQ-NF-07, REQ-NF-08

**Persona**: API Consumer (extends Developer / Service Operator)

**Requires**: none

**Tracker ID**: LOCAL

### Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | With at least one book in the store, `GET /books/random` returns `200 OK` and a JSON body equal to one of the store's books, with `id`, `title`, `author`, `year` and `available`. *(covers REQ-F-07, REQ-F-08)* |
| AC-2 | Every book in the store can be returned, including books on loan (`available: false`): the pick is uniform across `store.listBooks()`. With the random source fixed at its lowest value the first book is returned, and at its highest value the last book. *(covers REQ-F-09)* |
| AC-3 | With no books in the store, `GET /books/random` returns `404 Not Found` and the JSON body `{ "error": "No books" }`, with no stack details. *(covers REQ-F-10, REQ-NF-08)* |
| AC-4 | `/books/random` is not handled by `GET /books/:id` (it never returns `{ "error": "Book not found" }`), and `GET /books/1` still returns book 1. *(covers REQ-F-11)* |
| AC-5 | Unit tests using `node:test` + `node:assert` cover AC-1 to AC-4 (the empty store is produced by mocking `store.listBooks`), and `npm test` passes on the project's current Node version. *(covers REQ-F-12, REQ-NF-05, REQ-NF-06, REQ-NF-07)* |

### Notes
- One route in `src/app.js`, registered before `/books/:id`. No change to `src/store.js`, no new dependencies (REQ-NF-05).
- `package.json` test script becomes `node --test test/*.js` (REQ-NF-07).
- No authentication, same as the other `/books` routes. `Math.random()` is acceptable for a non-security pick (REQ-NF-08).
- Granularity deviation (approved story count 1): this story carries two scenario classes (happy path and empty-store error path). The 404 is a one-line guard in the same route, and a split would give no parallelism.

---

## Requirements Coverage Matrix — Cycle 2

| REQ-ID | Requirement (short) | Covered by Story | Status |
|---|---|---|---|
| REQ-F-07 | Expose GET /books/random | 2.1 AC-1 | Fully covered |
| REQ-F-08 | 200 with one book as JSON | 2.1 AC-1 | Fully covered |
| REQ-F-09 | Uniform random pick, on-loan books included | 2.1 AC-2 | Fully covered |
| REQ-F-10 | 404 { "error": "No books" } when empty | 2.1 AC-3 | Fully covered |
| REQ-F-11 | Not shadowed by /books/:id | 2.1 AC-4 | Fully covered |
| REQ-F-12 | Unit tests for 200 and 404 | 2.1 AC-5 | Fully covered |
| REQ-NF-05 | One route, no store change, no new deps | 2.1 AC-5, Notes | Fully covered |
| REQ-NF-06 | node:test; empty store via mock | 2.1 AC-5 | Fully covered |
| REQ-NF-07 | npm test runs on current Node | 2.1 AC-5 | Fully covered |
| REQ-NF-08 | Security Baseline: no auth, fixed error, Math.random acceptable | 2.1 AC-3, Notes | Fully covered |

**Coverage check**: 10/10 cycle-2 REQ-IDs fully covered by story 2.1.

**Granularity check**: 1 story, 5 ACs (at the ceiling of 5), 1 newly touched layer (route in `src/app.js`), no conjunction in the title. 1 recorded deviation: two scenario classes in one story, accepted with the approved story count of 1.
