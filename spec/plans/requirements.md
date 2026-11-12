# Requirements — bookshelf-api

> **Existing-system context derived locally; Atlas was not consulted.**

## Current Cycle — Add GET /books/oldest

Version: 1 · Branch: helix-work/add-get-books-oldest · AIRE v1.0

### Intent Analysis

| Field | Value |
|---|---|
| User request | Add GET /books/oldest, which returns the book with the earliest publication year. ACs: returns 200 with the book as JSON; returns 404 with an error message when there are no books; has unit tests for both cases. |
| Request type | New Feature (enhancement to an existing API) |
| Scope | Single component — `src/store.js` (new read-only query), `src/app.js` (new route), `test/` (new tests), `README.md` (endpoint table) |
| Complexity | Trivial |
| Depth | Minimal |
| Clarifications | spec/spec-generation/requirement-verification-questions.md — Q1 A, Q2 A, Q3 A (Helix band Approve) |
| Context Project artifacts consulted | none (Context Opt-In: no / no) |

### Functional Requirements

| ID | Requirement |
|---|---|
| REQ-F-07 | The API MUST expose a `GET /books/oldest` endpoint. A request to `/books/oldest` MUST reach this endpoint and MUST NOT be handled by `GET /books/:id`. |
| REQ-F-08 | When at least one book has a usable publication year, the endpoint MUST return HTTP `200` with a single book as a JSON object, in the same shape `GET /books/:id` returns (`id`, `title`, `author`, `year`, `available`). |
| REQ-F-09 | The returned book MUST be the one with the smallest `year` among books whose `year` is a usable publication year — an integer (`Number.isInteger(year)` is true). |
| REQ-F-10 | When two or more books share the earliest year, the endpoint MUST return the one with the lowest `id` (the one added first). With the seed data this is id 2, "The Pragmatic Programmer" (1999). (Q1 A) |
| REQ-F-11 | Books whose `year` is missing, `null`, or not an integer (for example the string `"1999"`) MUST be ignored when choosing the oldest book. (Q2 A) |
| REQ-F-12 | When the store holds no books, or no book has a usable year, the endpoint MUST return HTTP `404` with the JSON body `{ "error": "No books found" }`. (Q2 A, Q3 A) |
| REQ-F-13 | Unit tests MUST cover the 200 case (REQ-F-08, REQ-F-09) and the 404 case (REQ-F-12), and SHOULD also cover the tie-break (REQ-F-10) and the ignored-year rule (REQ-F-11). |

### Non-Functional Requirements

| ID | Requirement |
|---|---|
| REQ-NF-05 | Tests MUST use the existing `node:test` + `node:assert` toolchain and live in `test/` so `npm test` runs them; no new runtime or test dependencies. |
| REQ-NF-06 | Existing routes MUST keep their behaviour; in particular `GET /books/:id` still returns a book by numeric id, and the existing test suite still passes. |
| REQ-NF-07 | The change MUST stay small: the selection logic is a read-only store function in `src/store.js`, the route is added to `src/app.js`; no new files in `src/`. The README endpoint table lists the new route. |
| REQ-NF-08 | Security Baseline (always enabled): the endpoint takes no input, is read-only, returns only the book's own public fields, and its error body carries no stack trace or internal detail. |

### Extension Configuration

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | workflow start |
| Playwright Test Automation | Yes (mandatory) — N/A in practice: no UI | workflow start |
| Resiliency Baseline | No | previous cycle, reused |
| Property-Based Testing | No | previous cycle, reused |

### Out of Scope

- Returning several tied books, or a list of oldest books
- Validating or coercing `year` on `POST /books`
- Query parameters (for example filtering by author) on the new endpoint
- Persistence changes; authentication

---

## Previous Cycle — Health Endpoint (epic/health-endpoint, merged in PR #2)

> Kept for ID continuity: this cycle was not archived. Its IDs (REQ-F-01..06, REQ-NF-01..04) stay reserved.

> **Existing-system context derived locally; Atlas was not consulted.**

### Intent Analysis

| Field | Value |
|---|---|
| User request | Add a GET /health endpoint to bookshelf-api that returns status ok, the uptime in seconds and the number of books, with a test. Keep it small. |
| Request type | New Feature |
| Scope | Single component — `src/app.js` (new route) + `src/store.js` (read-only, existing `listBooks`) + new test |
| Complexity | Trivial |
| Depth | Minimal |

---

### Functional Requirements

| ID | Requirement |
|---|---|
| REQ-F-01 | The API MUST expose a `GET /health` endpoint. |
| REQ-F-02 | The endpoint MUST return HTTP status `200 OK` in the response. |
| REQ-F-03 | The response body MUST be a JSON object containing a `status` field with the value `"ok"`. |
| REQ-F-04 | The response body MUST contain an `uptimeSeconds` field holding the process uptime in seconds (a number). |
| REQ-F-05 | The response body MUST contain a `bookCount` field holding the current number of books in the in-memory store (a non-negative integer). |
| REQ-F-06 | A unit/integration test MUST exist for the endpoint that asserts the three fields above are present and have correct types. |

---

### Non-Functional Requirements

| ID | Requirement |
|---|---|
| REQ-NF-01 | The implementation MUST stay small: a single route added to `src/app.js`, using existing `store.listBooks()` and `process.uptime()`; no new files in `src/`. |
| REQ-NF-02 | The test MUST use the existing `node:test` + `node:assert` toolchain; no new test dependencies. |
| REQ-NF-03 | The endpoint MUST NOT require authentication or special headers. |
| REQ-NF-04 | Security Baseline (always enabled): the endpoint exposes only non-sensitive operational data (uptime, book count); no credentials, PII, or internal stack details are returned. |

---

### Extension Configuration (decided at Requirements Analysis)

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | workflow start |
| Playwright Test Automation | Yes (mandatory) | workflow start |
| Resiliency Baseline | No | Requirements Analysis |
| Property-Based Testing | No | Requirements Analysis |

---

### Out of Scope

- Authentication or authorisation on the health endpoint
- Persistence layer changes
- Additional health-check signals (memory, disk, DB ping)
- Changes to any existing route
