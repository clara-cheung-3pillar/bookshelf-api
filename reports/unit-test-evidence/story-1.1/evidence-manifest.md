# Evidence Manifest — Story 1.1 Unit Tests

**Story**: 1.1 — Search bookshelf by title and author
**Generated**: 2026-10-22T05:56:08Z
**Branch**: story/1.1-search-bookshelf-by-title-and-author

## Test Run
- **baseline-regression.log**: 10 tests, 10 pass, 0 fail (pre-change baseline)
- **unit-test-run.log**: 16 tests, 16 pass, 0 fail (final post-change run)
- **full-regression.log**: 16 tests, 16 pass, 0 fail (full regression post-change)
- **Regression delta**: 6 new passing tests, 0 new failures

## Coverage
- **coverage-summary.txt**: all files — 94.49% line, 94.74% branch, 92% functions
- **changed-lines-coverage.json**: searchBooks (100% line, 80% branch), GET /books route handler (100% on changed lines)
- **Threshold**: unitTestCoverageMin = 80%. All changed files meet threshold. ✅

## Toolchain
- Node.js v22.23.3 (node:test built-in)
- fast-check 3.x (PBT)
