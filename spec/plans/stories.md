EPIC TICKET: none (no Parent Epic recorded)

# Stories — GET /books Pagination and Sorting

> **Existing-system context derived locally; Atlas was not consulted.**
> Built with AIRE v1

---

## Story 1.1 — Paginate and sort GET /books

**As a** API consumer,
**I want** GET /books to support `page`, `limit`, `sort`, and `order` query parameters and return a `total` count,
**So that** I can efficiently browse and display large book catalogues without loading all records at once.

**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05, REQ-F-06, REQ-F-07, REQ-F-08, REQ-F-09, REQ-NF-01, REQ-NF-02, REQ-NF-03, REQ-NF-04

**Persona**: API Consumer / Frontend Developer

### Acceptance Criteria

| AC | Criterion |
|---|---|
| AC-1 | GET /books with no query params returns `{ total, page: 1, limit: 20, data: [...] }` with all seeded books in `data` sorted by `title` ascending. |
| AC-2 | GET /books?page=2&limit=2 returns the second page of 2 books with correct `total`, `page`, and `limit` fields. |
| AC-3 | GET /books?sort=author&order=asc returns books sorted by author ascending; GET /books?sort=year&order=desc returns books sorted by year descending; string sort is case-insensitive. |
| AC-4 | GET /books?page=999 returns `{ total, page: 999, limit: 20, data: [] }` with HTTP 200. |
| AC-5 | GET /books?sort=invalid returns 400 with `{ "error": "..." }`; same for invalid `order`, non-integer `page`, `limit` out of 1–50 range. |

### Implementation Notes

- Add `queryBooks({ page, limit, sort, order })` to `src/store.js`. Existing `listBooks()` MUST remain unchanged.
- Update the GET /books handler in `src/app.js` to parse/validate query params and call `queryBooks`.
- Sort via allowlist map (never raw-input property access); use locale-aware comparison for strings.
- Add test cases to `test/books.test.js` using `node:test` + `node:assert` + `node:http`.

### Story Metadata

| Field | Value |
|---|---|
| Story ID | 1.1 |
| Tracker ID | LOCAL |
| Status | Pending |
| Requires | none |
| Effort estimate | XS (< 1 day) |
