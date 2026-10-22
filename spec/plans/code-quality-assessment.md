> _Existing-system context derived locally; Atlas was not consulted._

# Code Quality Assessment

## Test Coverage

Measured by running `node --test test/books.test.js`:

- **Tests**: 3 passing, 0 failing (command output: `# pass 3  # fail 0`)
- **Overall**: Fair — core happy-path and one unhappy-path for lend/return covered; no HTTP-layer tests; error branches partially untested
- **Unit Tests**: 3 tests (store layer only — `listBooks`, `lend`, `giveBack`)
- **Integration Tests**: None (no HTTP-level tests; routes are exercised only by running the server manually)

## Code Quality Indicators

- **Linting**: Not configured (no `.eslintrc`, no prettier config)
- **Code Style**: Consistent — CommonJS modules, short pure functions, early-return guard clauses, nullish coalescing (`??`)
- **Documentation**: Minimal — one comment in `store.js` noting the in-memory approach

## Technical Debt

- In-memory store with no persistence — data is lost on restart; comment in `store.js` acknowledges this: "Fine for a demo; swap for a database later."
- No authentication or authorization on any endpoint.
- No HTTP-level tests (`test/books.test.js` tests the store directly, not the routes).
- `package.json` test script (`node --test test/`) resolves to a directory but Node's runner requires individual file paths or a glob — the script as written fails unless a file is named exactly `test` (confirmed by manual run; `node --test test/books.test.js` works correctly).

## Patterns and Anti-patterns

- **Good Patterns**:
  - Factory function (`createApp`) separates app construction from server startup — testable
  - In-memory repository pattern — clean interface boundary; swappable for a real store
  - Early-return guard clauses in routes reduce nesting
- **Anti-patterns**:
  - No input sanitization beyond presence checks (`title`, `author`, `borrower`)
  - Auto-incrementing integer IDs (fine for demo; not safe if concurrent writes are introduced)
