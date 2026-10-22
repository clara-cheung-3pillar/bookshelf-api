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
