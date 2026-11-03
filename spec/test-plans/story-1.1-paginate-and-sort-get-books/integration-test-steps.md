# Integration Test Steps — Story 1.1: Paginate and sort GET /books

> Tests the interaction between `src/store.js#queryBooks()` and the GET /books handler in `src/app.js`. Run using `node --test test/` after the story PR has merged into the epic branch.

---

## Preconditions

1. Story PR merged into `epic/books-pagination-sorting` branch.
2. `npm install` run.
3. The test suite seeds via `store.seed()` before each test (`beforeEach`).

---

## TC-INT-01 — Unit: queryBooks returns correct default structure

**Traces to**: AC-1

**Steps**:
1. Run `node --test test/books.test.js`
2. Confirm the test `returns default paginated response` (or similar) passes.

**Expected**:
- `queryBooks({})` returns an object with `total`, `page`, `limit`, `data`
- `total` = 4, `page` = 1, `limit` = 20, `data.length` = 4

---

## TC-INT-02 — Unit: pagination slices correctly

**Traces to**: AC-2

**Steps**:
1. Run `node --test test/books.test.js`
2. Confirm the pagination test passes.

**Expected**:
- `queryBooks({ page: 2, limit: 2 })` returns `data` with exactly 2 books
- Books are the 3rd and 4th in sorted order

---

## TC-INT-03 — Unit: page beyond data returns empty array

**Traces to**: AC-4

**Steps**:
1. Run `node --test test/books.test.js`
2. Confirm the out-of-range page test passes.

**Expected**:
- `queryBooks({ page: 999, limit: 20 })` returns `data: []` and `total: 4`

---

## TC-INT-04 — Unit: sort and order applied correctly

**Traces to**: AC-3

**Steps**:
1. Run `node --test test/books.test.js`
2. Confirm sorting tests pass for at minimum: sort=author+asc, sort=year+desc.

**Expected**:
- `queryBooks({ sort: 'author', order: 'asc' }).data[0].author` = `'Andrew Hunt'`
- `queryBooks({ sort: 'year', order: 'desc' }).data[0].year` = `2018`

---

## TC-INT-05 — Backward compatibility: listBooks() unchanged

**Traces to**: REQ-NF-03

**Steps**:
1. Run `node --test test/`
2. Confirm ALL pre-existing tests pass (books.test.js and health.test.js).

**Expected**:
- No existing test failures
- `GET /health` still returns correct `bookCount` (uses `listBooks()`)
