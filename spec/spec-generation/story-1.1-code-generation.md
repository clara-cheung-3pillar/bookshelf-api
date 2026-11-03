# Code Generation Plan — Story 1.1: Paginate and sort GET /books

**Story ID**: 1.1  
**Tracker ID**: LOCAL  
**Epic Link**: none  
**AIRE Version**: 1.0  
**Plan created**: 2026-11-03T00:36:00Z  
**Design reference**: none covers this story — built from ACs + requirements.md + architecture.md v2

## Story Context

**As an** API consumer, **I want** GET /books to support `page`, `limit`, `sort`, and `order` query parameters and return a `total` count, **so that** I can browse large book catalogues efficiently.

**Dependencies**: none (no `requires`)  
**Enables**: nothing downstream

## REQ/AC Trace Summary

| REQ-ID | AC(s) | Plan Step(s) |
|---|---|---|
| REQ-F-01 (page param) | AC-1, AC-2, AC-4 | Step 1, Step 2 |
| REQ-F-02 (limit 1–50) | AC-1, AC-2, AC-5 | Step 1, Step 2 |
| REQ-F-03 (sort param) | AC-1, AC-3 | Step 1, Step 2 |
| REQ-F-04 (order param) | AC-1, AC-3 | Step 1, Step 2 |
| REQ-F-05 (response shape) | AC-1, AC-2, AC-3, AC-4 | Step 2 |
| REQ-F-06 (sort logic + case-insensitive) | AC-3 | Step 1 |
| REQ-F-07 (out-of-range page → empty data) | AC-4 | Step 1 |
| REQ-F-08 (invalid params → 400) | AC-5 | Step 2 |
| REQ-F-09 (tests) | AC-1–AC-5 | Step 3 |
| REQ-NF-01 (confined scope) | — | Verified in Step 4 |
| REQ-NF-02 (node:test toolchain) | — | Step 3 |
| REQ-NF-03 (listBooks() unchanged) | — | Step 1 (additive) |
| REQ-NF-04 (allowlist security) | AC-5 | Step 2 |

**Trace completeness**: every REQ-ID and every AC is covered in ≥1 plan step. ✅

---

## Step 1 — Business Logic: `src/store.js` — add `queryBooks()` (REQ-F-01 through REQ-F-07, REQ-NF-03, REQ-NF-04)

- [ ] Add `queryBooks({ page = 1, limit = 20, sort = 'title', order = 'asc' } = {})` function to `src/store.js`.
- [ ] Implement sort via an **allowlist map** (`const SORT_FIELDS = { title: 'title', author: 'author', year: 'year' }`); use `SORT_FIELDS[sort]` — never `book[sort]` directly (REQ-NF-04, security baseline).
- [ ] Sort the full book list using `localeCompare` for string fields (case-insensitive) and numeric comparison for `year` (REQ-F-06).
- [ ] Apply `order` (asc/desc) by multiplying the comparator result by `+1` or `-1` (REQ-F-04).
- [ ] Compute `total = books.size` (before any slice) (REQ-F-05).
- [ ] Compute `start = (page - 1) * limit`; slice `sorted.slice(start, start + limit)` (REQ-F-01, REQ-F-02, REQ-F-07).
- [ ] Return `{ total, page, limit, data }` (REQ-F-05).
- [ ] Export `queryBooks` alongside existing exports — `listBooks()` MUST remain unchanged (REQ-NF-03).

**Design reference**: none covers this component — built from ACs only.

## Step 2 — API Layer: `src/app.js` — update GET /books handler (REQ-F-01 through REQ-F-08, REQ-NF-04)

- [ ] In the GET /books handler, parse `page`, `limit`, `sort`, `order` from `req.query`.
- [ ] **Validation (allowlist, REQ-NF-04)**:
  - `page`: must be a positive integer (`Number.isInteger(p) && p >= 1`) — else 400 `"page must be a positive integer"`.
  - `limit`: must be an integer in [1, 50] — else 400 `"limit must be an integer between 1 and 50"`.
  - `sort`: must be one of `['title', 'author', 'year']` — else 400 `"sort must be one of: title, author, year"`.
  - `order`: must be one of `['asc', 'desc']` — else 400 `"order must be one of: asc, desc"`.
- [ ] On any validation error: `return res.status(400).json({ error: '...' })`.
- [ ] Call `store.queryBooks({ page, limit, sort, order })` and return the result as JSON with `200 OK`.

**Design reference**: none covers this component — built from ACs only.

## Step 3 — Unit Test & Coverage: `test/books.test.js` (REQ-F-09, REQ-NF-02)

- [ ] Add HTTP-level tests using `node:test` + `node:assert` + `node:http` (consistent with `test/health.test.js` pattern).
- [ ] Start a test server on a random port in `before()` / close in `after()`.
- [ ] Add tests covering all 5 ACs:
  - **AC-1**: GET /books (no params) → `{ total:4, page:1, limit:20, data:[4 books sorted by title asc] }`.
  - **AC-2**: GET /books?page=2&limit=2 → second page, 2 books, correct total/page/limit.
  - **AC-3**: sort=author&order=asc → first book by author asc; sort=year&order=desc → first book year 2018.
  - **AC-4**: page=999 → `{ total:4, page:999, limit:20, data:[] }` with 200.
  - **AC-5**: sort=invalid → 400; order=sideways → 400; page=abc → 400; limit=0 → 400; limit=51 → 400.
- [ ] Run tests with `node --test --experimental-test-coverage` to measure coverage.
- [ ] Target coverage ≥ 80% on changed lines in `src/store.js` and `src/app.js`.

**Design reference**: none — test structure mirrors existing `test/health.test.js`.

## Step 4 — API & Contract Testing Gate (REQ-F-01 through REQ-F-08)

- [ ] Generate `tests/api/books-pagination.test.js` — automated API tests against a locally-started server covering the same 5 ACs, using `node:test` + `node:http`.
- [ ] Run the API tests against a started server instance.
- [ ] All tests must pass.

## Step 5 — Behaviour Gate B1 + B2 + B3 (last story)

- [ ] Run `spec/behavior/1.1-paginate-sort-books.feature` scenarios — B1 (this story's feature), B2 (all other existing feature files stay green).
- [ ] Since this is the ONLY story in the cycle, it IS the last story → B3 also runs (`spec/behavior.feature`).

## Step 6 — Full Regression vs Baseline

- [ ] Run complete test suite (`node --test test/*.test.js tests/api/books-pagination.test.js`).
- [ ] Zero NEW failures vs `baseline-regression.log`.

## Step 7 — Static Eval D1–D7

- [ ] D1: ESLint on changed files (src/app.js, src/store.js, test/books.test.js, tests/api/) — zero new errors.
- [ ] D2: TypeScript — N/A (no TypeScript in this project).
- [ ] D3: semgrep on changed files — zero new critical/high findings.
- [ ] D4: npm audit — delta vs baseline (1 pre-existing high from body-parser; no new findings).
- [ ] D5: license-checker — no new disallowed licenses.
- [ ] D6: Complexity (ESLint complexity rule) — no functions exceeding 12.
- [ ] D7: gitleaks — zero new findings in app code (2 pre-existing in aire-workflow template).

## Step 8 — J1/J2 Judge Gates

- [ ] J1 (architecture): score ≥ llmJudgeArchitectureScoreMin (0.85 per config.json template default; project config has no override).
- [ ] J2 (security): score ≥ llmJudgeSecurityScoreMin (0.85).

## Step 9 — Commit + PR

- [ ] Stage all changed files: src/app.js, src/store.js, test/books.test.js, tests/api/, reports/, spec/spec-generation/, runtime-artifacts/stories/story-1.1/.
- [ ] Run work-unit guard: `sh aire-workflow/templates/hooks/check-work-unit.sh story-1.1`.
- [ ] Commit with `AIRE-Version: 1` trailer.
- [ ] Push story branch; raise PR → epic/books-pagination-sorting via pr-generator skill.
- [ ] Auto PR review via pr-review skill.
