# Requirements — GET /books Pagination and Sorting

> **Existing-system context derived locally; Atlas was not consulted.**

## Intent Analysis

| Field | Value |
|---|---|
| User request | Add pagination and sorting to GET /books (`page`, `limit`, `sort=title\|author\|year`, `order=asc\|desc`). Return total count. Add tests. Keep it to a single story. |
| Request type | Enhancement |
| Scope | Two files — `src/store.js` (new `queryBooks` helper) + `src/app.js` (updated GET /books route) + `test/books.test.js` (new test cases) |
| Complexity | Low |
| Depth | Minimal |

---

## Functional Requirements

| ID | Requirement |
|---|---|
| REQ-F-01 | GET /books MUST accept an optional `page` query parameter (positive integer, default `1`). |
| REQ-F-02 | GET /books MUST accept an optional `limit` query parameter (integer 1–50 inclusive, default `20`). |
| REQ-F-03 | GET /books MUST accept an optional `sort` query parameter with allowed values `title`, `author`, `year` (default `title`). |
| REQ-F-04 | GET /books MUST accept an optional `order` query parameter with allowed values `asc`, `desc` (default `asc`). |
| REQ-F-05 | The response body MUST be a JSON object (not an array) containing: `total` (total books before pagination), `page` (current page), `limit` (page size), and `data` (array of book objects for the page). |
| REQ-F-06 | Books MUST be sorted by the `sort` field in the direction specified by `order` before pagination is applied. String fields (`title`, `author`) MUST sort case-insensitively. |
| REQ-F-07 | If `page` exceeds available pages, `data` MUST be an empty array; response is still `200 OK`. |
| REQ-F-08 | Invalid parameter values MUST return `400 Bad Request` with `{ "error": "<descriptive message>" }`. This includes `limit` values outside the 1–50 range. |
| REQ-F-09 | Tests MUST cover: default response shape, pagination (custom `page`/`limit`), all three `sort` fields, both `order` directions, out-of-range page, and at least one invalid-parameter 400 response. |

---

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| REQ-NF-01 | All changes confined to `src/store.js`, `src/app.js`, `test/books.test.js`; no new runtime dependencies. |
| REQ-NF-02 | Tests MUST use existing `node:test` + `node:assert` + `node:http` toolchain. |
| REQ-NF-03 | Backward compatibility: existing calls to `store.listBooks()` MUST work unchanged. |
| REQ-NF-04 | Security Baseline (always enabled): sort/order fields validated via allowlist; no dynamic property access from raw input. |

---

## Extension Configuration

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | workflow start |
| Playwright Test Automation | Yes (mandatory) | workflow start |
| Resiliency Baseline | No | carried from previous cycle |
| Property-Based Testing | No | carried from previous cycle |


## Out of Scope

- Authentication or authorisation on GET /books
- Persistence layer changes (store remains in-memory)
- Filtering by field value (e.g., by author name)
- Changes to any other existing route
