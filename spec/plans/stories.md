EPIC TICKET: none (no Parent Epic recorded)

# Stories — bookshelf-api Books Pagination and Sorting

> **Existing-system context derived locally; Atlas was not consulted.**

---

## Story 1.1 — Paginate and sort GET /books

**As a** bookshelf API consumer,
**I want** `GET /books` to accept `page`, `limit`, `sort`, and `order` query parameters and return a total count,
**So that** I can browse large catalogues efficiently and display books in a meaningful order.

**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05, REQ-F-06, REQ-F-07, REQ-F-08, REQ-NF-01, REQ-NF-02, REQ-NF-03, REQ-NF-04

**Persona**: API Consumer / Developer

### Acceptance Criteria

- **AC-1** (default response shape — REQ-F-05, REQ-F-06): A `GET /books` request with no query params returns `{ "data": [...], "total": N, "page": 1, "limit": 10 }`. `total` equals the catalogue size; `data` contains at most 10 books.
- **AC-2** (pagination — REQ-F-01, REQ-F-02): `GET /books?page=2&limit=2` returns the correct slice. Requesting a page beyond the last page returns `data: []` with the correct `total`.
- **AC-3** (sort by field asc — REQ-F-03, REQ-F-04): `GET /books?sort=title` returns all books sorted alphabetically by title ascending; `GET /books?sort=author` by author ascending; `GET /books?sort=year` by year ascending.
- **AC-4** (sort desc — REQ-F-04): `GET /books?sort=year&order=desc` returns books with the highest year first.
- **AC-5** (invalid params — REQ-F-07): `GET /books?sort=isbn` returns `400` with `{ "error": "..." }`; `GET /books?page=0` returns `400`; `GET /books?limit=-1` returns `400`.

**SPIDR note**: Pagination and sorting are kept in one story — they share the same response-shape change (REQ-F-05) and neither is independently observable without the other refactor. User explicitly requested 1 story.

### Notes
- Implementation touches `src/app.js` (route handler) and `src/store.js` (listBooks helper or inline sort/slice logic).
- No new runtime dependencies (REQ-NF-02).
- Uses `node:test` + `node:assert` (REQ-NF-03).
- No credentials, PII, or stack traces returned (REQ-NF-04 — Security Baseline).

---

## Requirements Coverage Matrix

| REQ-ID | Requirement (short) | Covered by Story | Status |
|---|---|---|---|
| REQ-F-01 | page param | 1.1 AC-1, AC-2 | Fully covered |
| REQ-F-02 | limit param | 1.1 AC-1, AC-2 | Fully covered |
| REQ-F-03 | sort param | 1.1 AC-3 | Fully covered |
| REQ-F-04 | order param | 1.1 AC-3, AC-4 | Fully covered |
| REQ-F-05 | Response shape { data, total, page, limit } | 1.1 AC-1 | Fully covered |
| REQ-F-06 | total = catalogue size before slicing | 1.1 AC-1, AC-2 | Fully covered |
| REQ-F-07 | 400 on invalid params | 1.1 AC-5 | Fully covered |
| REQ-F-08 | Tests for all scenarios | 1.1 AC-1 through AC-5 | Fully covered |
| REQ-NF-01 | No existing tests broken | 1.1 Notes | Fully covered |
| REQ-NF-02 | In-memory sort, no new deps | 1.1 Notes | Fully covered |
| REQ-NF-03 | node:test + node:assert | 1.1 Notes | Fully covered |
| REQ-NF-04 | Security Baseline | 1.1 Notes | Fully covered |

**Coverage check**: 12/12 REQ-IDs fully covered by story 1.1 ACs.

**Granularity check**: 1 story, 5 ACs (at ceiling), touches 2 existing files (no new layer), no title conjunction. 0 ceiling violations.
