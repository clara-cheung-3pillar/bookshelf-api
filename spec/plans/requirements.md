# Requirements — Health Endpoint

> **Existing-system context derived locally; Atlas was not consulted.**

## Intent Analysis

| Field | Value |
|---|---|
| User request | Add a GET /health endpoint to bookshelf-api that returns status ok, the uptime in seconds and the number of books, with a test. Keep it small. |
| Request type | New Feature |
| Scope | Single component — `src/app.js` (new route) + `src/store.js` (read-only, existing `listBooks`) + new test |
| Complexity | Trivial |
| Depth | Minimal |

---

## Functional Requirements

| ID | Requirement |
|---|---|
| REQ-F-01 | The API MUST expose a `GET /health` endpoint. |
| REQ-F-02 | The endpoint MUST return HTTP status `200 OK` in the response. |
| REQ-F-03 | The response body MUST be a JSON object containing a `status` field with the value `"ok"`. |
| REQ-F-04 | The response body MUST contain an `uptimeSeconds` field holding the process uptime in seconds (a number). |
| REQ-F-05 | The response body MUST contain a `bookCount` field holding the current number of books in the in-memory store (a non-negative integer). |
| REQ-F-06 | A unit/integration test MUST exist for the endpoint that asserts the three fields above are present and have correct types. |

---

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| REQ-NF-01 | The implementation MUST stay small: a single route added to `src/app.js`, using existing `store.listBooks()` and `process.uptime()`; no new files in `src/`. |
| REQ-NF-02 | The test MUST use the existing `node:test` + `node:assert` toolchain; no new test dependencies. |
| REQ-NF-03 | The endpoint MUST NOT require authentication or special headers. |
| REQ-NF-04 | Security Baseline (always enabled): the endpoint exposes only non-sensitive operational data (uptime, book count); no credentials, PII, or internal stack details are returned. |

---

## Extension Configuration (decided at Requirements Analysis)

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | workflow start |
| Playwright Test Automation | Yes (mandatory) | workflow start |
| Resiliency Baseline | No | Requirements Analysis |
| Property-Based Testing | No | Requirements Analysis |

---

## Out of Scope

- Authentication or authorisation on the health endpoint
- Persistence layer changes
- Additional health-check signals (memory, disk, DB ping)
- Changes to any existing route

---
---

# Requirements — Cycle 2: Random Book Endpoint

> **Existing-system context derived locally; Atlas was not consulted.**
> Cycle 1 requirements above (REQ-F-01 to REQ-F-06, REQ-NF-01 to REQ-NF-04) are delivered and merged. Cycle 2 IDs continue the sequence; no ID is reused.

## Intent Analysis

| Field | Value |
|---|---|
| User request | Add GET /books/random, which returns one book chosen at random. ACs: returns 200 with the book as JSON; returns 404 with an error message when there are no books; has unit tests for both cases. |
| Request type | New Feature |
| Clarity | Clear |
| Scope | Single component: one route in `src/app.js` (reads existing `store.listBooks()`) plus one new test file |
| Complexity | Trivial |
| Depth | Minimal (no clarifying-questions file: the request is exceptionally clear; the assumptions below are stated for review instead) |
| Context Project artifacts consulted | None (opted out) |

## Functional Requirements

| ID | Requirement |
|---|---|
| REQ-F-07 | The API MUST expose a `GET /books/random` endpoint. |
| REQ-F-08 | When the store holds at least one book, the endpoint MUST return `200 OK` with a JSON body that is exactly one book from the store, in the same shape `GET /books/:id` returns (`id`, `title`, `author`, `year`, `available`). |
| REQ-F-09 | The book MUST be picked uniformly at random from all books in the store, independently on each request. Books on loan are included. |
| REQ-F-10 | When the store holds no books, the endpoint MUST return `404 Not Found` with the JSON body `{ "error": "No books" }`. |
| REQ-F-11 | `GET /books/random` MUST NOT be captured by the `GET /books/:id` route, and `GET /books/:id` behaviour MUST stay unchanged. |
| REQ-F-12 | Unit tests MUST cover the 200 case (the body is one of the store's books) and the 404 case (empty store, error body). |

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| REQ-NF-05 | Keep it small: one route added to `src/app.js`, using the existing `store.listBooks()`. No new runtime dependencies and no change to `src/store.js`. |
| REQ-NF-06 | Tests use the existing `node:test` + `node:assert` toolchain. The empty-store case is produced by mocking `store.listBooks` within the test, not by adding a store API. |
| REQ-NF-07 | `npm test` MUST run the test suite on the project's current Node version. Today `node --test test/` fails on Node 26, so the script changes to `node --test test/*.js`. |
| REQ-NF-08 | Security Baseline (always enabled): no authentication, consistent with the other `/books` routes. The response exposes only fields already public through `GET /books`. `Math.random()` is acceptable because the pick is not security-relevant. Errors return the fixed message, never stack details. |

## Assumptions (please confirm or change at the gate)

1. Error body text is `{ "error": "No books" }`, matching the style of the existing `{ "error": "Book not found" }`.
2. Every book is eligible, including books that are on loan (`available: false`).
3. No query parameters (for example, filtering by availability) in this cycle.

## Extension Configuration

Unchanged from cycle 1: Security Baseline Yes (mandatory), Playwright Test Automation Yes (mandatory, N/A here: no UI), Resiliency Baseline No, Property-Based Testing No.

## Out of Scope

- Filtering, weighting or seeding the random choice
- Returning more than one book
- Changes to `src/store.js` or any existing route
