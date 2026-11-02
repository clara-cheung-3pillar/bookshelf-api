# Code Generation Plan — Story 1.1: Paginate and sort GET /books

**Story ID**: 1.1
**Tracker ID**: LOCAL
**Branch**: story/1.1-paginate-sort-books (cut from epic/books-pagination-sorting)
**Plan created**: 2026-11-02T22:41:48Z
**Status**: Auto-approved (no GATE 2) — executing now

**Design reference**: none (no UI prototype or API spec reference registered — built from ACs and architecture.md)

## REQ/AC Trace Summary

| Plan step | REQ-IDs | ACs |
|---|---|---|
| Step 1 — store.queryBooks() | REQ-F-01..F-07, REQ-NF-02 | AC-1..AC-5 |
| Step 2 — app.js handler | REQ-F-01..F-07, REQ-NF-04 | AC-1..AC-5 |
| Step 3 — Unit tests | REQ-F-08, REQ-NF-01..NF-03 | AC-1..AC-5 |

All 12 REQ-IDs covered. All 5 ACs covered. Trace completeness: PASS.

---

## Part 1: Plan

### Step 1 — Business Logic: store.queryBooks() [REQ-F-01..F-06, REQ-NF-02]

- [ ] Add `queryBooks({ page=1, limit=10, sort, order='asc' })` to `src/store.js`
  - Takes all books from the Map (insertion order)
  - If `sort` is set, sort by that field (`title`, `author`, `year`) in `order` direction
  - Slice the result to the correct page window: `start=(page-1)*limit`, `end=start+limit`
  - Return `{ data: slicedBooks, total: totalCount }`
  - Preserve existing `listBooks()` export (used by `GET /health`)

### Step 2 — API Layer: GET /books handler [REQ-F-01..F-07, REQ-NF-04]

- [ ] Modify the `GET /books` route in `src/app.js`
  - Parse and validate `page`, `limit`, `sort`, `order` from `req.query`
  - Validation rules:
    - `page`: integer ≥ 1 (default 1); non-integer or < 1 → 400
    - `limit`: integer ≥ 1 (default 10); non-integer or < 1 → 400
    - `sort`: one of `['title','author','year']` or omitted; anything else → 400
    - `order`: one of `['asc','desc']` (default 'asc'); anything else → 400
  - On valid params: call `store.queryBooks({ page, limit, sort, order })`
  - Return `{ data, total, page, limit }` with status 200
  - On validation error: return `{ error: '<descriptive message>' }` with status 400

### Step 3 — Unit Tests [REQ-F-08, REQ-NF-01..NF-03]

- [ ] Update `test/books.test.js` with new test cases:
  - Default response shape (`data`, `total`, `page`, `limit`)
  - Pagination slicing (page=2, limit=2)
  - Beyond-last-page (empty data, correct total)
  - Sort by title asc, author asc, year asc
  - Sort by year desc
  - Invalid sort → 400
  - page=0 → 400
  - limit=-1 → 400
- [ ] Preserve existing `listBooks()` store tests
- [ ] Run tests and check coverage ≥ 80% (unitTestCoverageMin from config)

---

## Part 2: Generation Tracking

- [ ] Step 1 complete — store.queryBooks() generated
- [ ] Step 2 complete — app.js GET /books handler updated
- [ ] Step 3 complete — test/books.test.js updated
- [ ] All tests pass, coverage ≥ 80%
