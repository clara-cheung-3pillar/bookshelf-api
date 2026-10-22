# Requirements — bookshelf-api: GET /books Search Feature

**Generated**: 2026-10-22T05:06:46Z
**AIRE Version**: 1.0
**Depth**: Minimal (request is specific and complete; draft already implemented and reviewed)

---

## Intent Analysis

| Field | Value |
|---|---|
| **User request** | "Let people search the bookshelf: GET /books should take an optional q parameter that matches title or author, case-insensitive, with tests and a README update." (refined during RE gate: also match year when q is a 4-digit number) |
| **Request type** | Enhancement — adding optional search to an existing endpoint |
| **Scope** | Single component (store.js data layer + app.js router + test/books.test.js + README.md) |
| **Complexity** | Simple — additive, no schema changes, no new endpoints, no external dependencies |

---

## Functional Requirements

### REQ-F-01 — Optional search parameter on GET /books
`GET /books` MUST accept an optional query parameter `q`. When `q` is absent the endpoint returns all books, preserving the existing behaviour exactly.

### REQ-F-02 — Title match (case-insensitive substring)
When `q` is provided, the response MUST include every book whose `title` contains `q` as a substring, case-insensitively (e.g. `?q=pragmatic` matches *The Pragmatic Programmer*).

### REQ-F-03 — Author match (case-insensitive substring)
When `q` is provided, the response MUST include every book whose `author` contains `q` as a substring, case-insensitively (e.g. `?q=MARTIN` matches both *Martin Kleppmann* and *Martin Fowler*).

### REQ-F-04 — Year match for 4-digit queries
When `q` is a string of exactly four ASCII digits, the response MUST also include every book whose `year` equals that number (e.g. `?q=1999` matches books with `year: 1999`). Strings that are not exactly four digits MUST NOT trigger year matching.

### REQ-F-05 — No-match returns empty array, not 404
When `q` is provided and no books match, the endpoint MUST return `200 OK` with an empty JSON array `[]`. A 404 is not appropriate for a search with no results.

### REQ-F-06 — Test coverage
The search behaviour (REQ-F-01 through REQ-F-05) MUST be covered by automated tests using the project's existing test tooling (Node.js built-in `node:test`). Tests MUST run with `node --test test/books.test.js` and all pass.

### REQ-F-07 — README documentation
The README endpoint table MUST document the `?q` parameter and state explicitly that matching is case-insensitive and that a 4-digit query also matches by year.

---

## Non-Functional Requirements

### REQ-NF-01 — No performance regression on unfiltered requests
Requests without `?q` MUST continue to call `listBooks()` directly (no filtering loop). Performance of the unfiltered path MUST not be affected.

### REQ-NF-02 — Backward compatibility
The change MUST be additive only. No existing response shapes, status codes, or route signatures may be altered. Clients that do not send `?q` receive the same response as before.

### REQ-NF-03 — No new dependencies
The search feature MUST be implemented using only the existing Node.js runtime and Express 4.x already present in the project. No new npm packages may be added.

---

## Resiliency Requirements (Resiliency Baseline extension — enabled)

**Workload classification** (RESILIENCY-01): This is an in-memory demo API with no persistence, no external dependencies, and no SLA commitments. Classified as **Low criticality**. Business impact of unavailability: minimal (internal team demo tool; no revenue, no regulatory exposure). Upstream/downstream dependencies: none beyond the Node.js process itself.

**Availability and recovery targets** (RESILIENCY-02): **N/A** — this is a stateless in-memory demo; there are no HA or DR requirements. The store resets on restart by design. No RTO/RPO commitments.

**Rules RESILIENCY-03 through RESILIENCY-15**: **N/A at this stage** — no cloud infrastructure, no CI/CD pipeline in scope, no data persistence, no multi-region deployment. These rules will be revisited if the project evolves toward production use.

---

## Property-Based Testing Requirements (PBT extension — full enforcement)

Per **PBT-01**, the following testable properties are identified for `searchBooks(q)` and MUST be documented in Functional Design and implemented as PBT tests during Code Generation:

| Property | Category | Description |
|---|---|---|
| **Subset invariant** | Invariant | `searchBooks(q)` always returns a subset of `listBooks()` — no result can appear that is not in the full catalogue |
| **Empty-string completeness** | Invariant | `searchBooks('')` returns the same set as `listBooks()` (empty string matches every non-empty title and author) |
| **No-match invariant** | Invariant | `searchBooks('zzzz-guaranteed-no-match-xyz')` returns `[]` |
| **Case-insensitivity** | Invariant | For any book `b` and any `q` that is a substring of `b.title`, `searchBooks(q.toUpperCase())` and `searchBooks(q.toLowerCase())` both include `b` |
| **Year-match precision** | Invariant | For a 4-digit `q` that matches no title or author, `searchBooks(q)` returns exactly the books whose `year` equals `Number(q)` |

---

## Acceptance Criteria Summary

| ID | Criterion | REQ |
|---|---|---|
| AC-1 | `GET /books` with no `?q` returns all seeded books | REQ-F-01 |
| AC-2 | `GET /books?q=pragmatic` returns only *The Pragmatic Programmer* | REQ-F-02 |
| AC-3 | `GET /books?q=MARTIN` returns both Martin Kleppmann and Martin Fowler books | REQ-F-03 |
| AC-4 | `GET /books?q=martin` (lowercase) returns the same as AC-3 | REQ-F-03 |
| AC-5 | `GET /books?q=1999` returns books with `year: 1999` | REQ-F-04 |
| AC-6 | `GET /books?q=99` does NOT match books by year | REQ-F-04 |
| AC-7 | `GET /books?q=zzz-no-match` returns `200 OK` with `[]` | REQ-F-05 |
| AC-8 | All search tests pass with `node --test test/books.test.js` | REQ-F-06 |
| AC-9 | README states `?q` matches title, author (case-insensitive), and year (4-digit) | REQ-F-07 |
| AC-10 | `GET /books` (no q) continues to return all books without filtering logic | REQ-NF-01 |
| AC-11 | No npm packages added | REQ-NF-03 |

---

## Extension Compliance Summary

| Extension | Status | Notes |
|---|---|---|
| Security Baseline | N/A at this stage — no new auth surface | No new endpoints, no new data exposure |
| Playwright Test Automation | N/A — no UI layer | REST API only |
| Resiliency Baseline | Addressed — Low criticality, all other rules N/A | In-memory demo; no cloud/infra |
| Property-Based Testing | Properties identified — PBT tests required at Code Generation | See Testable Properties table above |
