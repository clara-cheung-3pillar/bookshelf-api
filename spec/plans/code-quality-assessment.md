> *Existing-system context derived locally; Atlas was not consulted.*

# Code Quality Assessment

## Test Coverage
- **Overall**: Low — tests cover the store layer only; no HTTP-level tests
- **Unit Tests**: 3 tests, 3 passing (measured: `node --test test/books.test.js` — pass 3, fail 0)
- **Integration Tests**: None — no HTTP integration tests exist
- **Covered scenarios**: `listBooks()` count, `lend()` availability enforcement, `giveBack()` availability restoration
- **Uncovered scenarios**: `addBook()`, `getBook()`, `giveBack()` on already-returned loan, all HTTP route handlers (status codes, body validation)

## Code Quality Indicators
- **Linting**: Not configured (no `.eslintrc`, `.prettierrc`, or similar)
- **Code Style**: Consistent — single-quote strings, `??` null-coalescing, arrow functions throughout
- **Documentation**: Sparse — a one-line comment in `store.js`; no JSDoc; no README API docs

## Technical Debt
- `package.json` script `"test": "node --test test/"` passes the directory, but the runner cannot load `test/` as a module. Running `node --test test/books.test.js` is required. This makes the default `npm test` command fail (exit 1).
- No HTTP-level tests — the route layer (status codes, validation responses) is completely untested.
- In-memory store is ephemeral — data is lost on every restart; no persistence layer.
- No authentication / authorization on any endpoint.

## Patterns and Anti-patterns
- **Good Patterns**:
  - Factory function `createApp()` enables test isolation
  - `seed()` makes tests reproducible
  - Clean separation of route and data layers
- **Anti-patterns**:
  - Direct module-level `require('./store')` in `app.js` (not injected) — makes mocking harder
  - No input sanitisation beyond presence checks
