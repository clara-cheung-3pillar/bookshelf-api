# Requirements — Books Pagination and Sorting

> **Existing-system context derived locally; Atlas was not consulted.**

## Intent Analysis

| Field | Value |
|---|---|
| User request | Add pagination and sorting to GET /books (`page`, `limit`, `sort=title\|author\|year`, `order=asc\|desc`). Return total count. Add tests. Keep it to a single story. |
| Request type | Enhancement |
| Scope | Single component — `src/app.js` (route handler) + `src/store.js` (listBooks or new helper) + `test/books.test.js` |
| Complexity | Simple |
| Depth | Minimal |

---

## Functional Requirements

| ID | Requirement |
|---|---|
| REQ-F-01 | `GET /books` MUST accept an optional `page` query parameter (positive integer, default 1). |
| REQ-F-02 | `GET /books` MUST accept an optional `limit` query parameter (positive integer, default 10). |
| REQ-F-03 | `GET /books` MUST accept an optional `sort` query parameter with allowed values: `title`, `author`, `year`. Omitting it returns books in insertion order. |
| REQ-F-04 | `GET /books` MUST accept an optional `order` query parameter with allowed values: `asc`, `desc`. Default `asc`; ignored when `sort` is omitted. |
| REQ-F-05 | The response body MUST change from a bare array to an object: `{ "data": [...], "total": N, "page": P, "limit": L }`. |
| REQ-F-06 | `total` MUST reflect the count of ALL books in the catalogue before pagination is applied. |
| REQ-F-07 | Passing an invalid value for `page`, `limit`, `sort`, or `order` MUST return `400 Bad Request` with a descriptive `error` field. |
| REQ-F-08 | Tests MUST cover: (a) default (no params) — response shape and total; (b) pagination slicing; (c) sort by title asc, author asc, year desc; (d) invalid-param 400s. |

---

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| REQ-NF-01 | The implementation MUST NOT break any existing passing tests. |
| REQ-NF-02 | Sorting MUST be performed in-memory; no new runtime dependencies are introduced. |
| REQ-NF-03 | Tests MUST use the existing `node:test` + `node:assert` toolchain; no new test libraries. |
| REQ-NF-04 | Security Baseline (always enabled): no sensitive data exposed; invalid query parameters are rejected with a clear error (no internal stack traces). |

---

## Extension Configuration (this cycle)

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | workflow start |
| Playwright Test Automation | Yes (mandatory) | workflow start |
| Resiliency Baseline | No | Requirements Analysis (carried from prior cycle) |
| Property-Based Testing | No | Requirements Analysis (carried from prior cycle) |

---

## Out of Scope

- Sorting or filtering by fields other than `title`, `author`, `year`
- Persistent storage or database changes
- Authentication on `GET /books`
- Changes to any other existing route
