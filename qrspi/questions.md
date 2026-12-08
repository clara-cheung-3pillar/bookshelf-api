# Technical Questions: GET /loans/overdue

## Questions

1. **Data model — `dueAt` field on loans**: Issue #22 adds a `dueAt` field to loans. What is the data type (ISO timestamp string, milliseconds since epoch, Date object, etc.) and how is it calculated or set when a loan is created? Does it need to be passed at loan creation time or is it computed from a fixed loan duration?

2. **Loan data structure — book title inclusion**: Currently, loans store only `bookId`, `borrower`, `lentAt`, and `returnedAt`. To return each loan with its book's `title`, should the endpoint query the book data at response time (via `store.getBook()`), or should loans store a denormalized copy of the title?

3. **Store API — filtering and listing loans**: The `store` module currently exports `seed`, `addBook`, `listBooks`, `getBook`, `lend`, and `giveBack`. To fetch overdue loans, do we need a new store function (e.g., `listOverdueLoans()`) or should the endpoint implement the filtering logic directly against a new `listLoans()` function?

4. **Time source for comparison**: How should the endpoint determine "now" to compare against `dueAt`? Should it use `new Date()` directly in the endpoint, or should time be injected/mockable through the store for testing without actual delays?

5. **Sorting order — most overdue first**: What determines the sort order when multiple loans are past due? Should they be sorted by `dueAt` ascending (oldest due date first, most overdue), or by another field?

6. **API pattern — GET /loans vs GET /loans/overdue**: Currently all endpoints operate on books or individual loans (via `/books/:id/loans` or `/loans/:id/return`). Should `GET /loans/overdue` follow the same nested pattern (e.g., as a sub-collection), or is a top-level `GET /loans/overdue` endpoint appropriate?

7. **Testing — clock control**: The acceptance criteria state tests must "set the clock; they do not wait." Does the store need a way to override the current time (e.g., `store.setNow()` or passing time to functions), or should tests mock `Date` globally?

8. **Response schema**: Should the loan objects in the response include all existing fields (`id`, `bookId`, `borrower`, `lentAt`, `returnedAt`, `dueAt`) plus the new `title` field, or is a subset appropriate?

## Sources

- **Helix documents**: None available.
- **Knowledge graph**: Confirmed codebase has TypeScript/JavaScript (6 files, 202 lines), with `package.json` listing Express as the only dependency and Node 20+ required.
- **Files read**: `src/app.js` (current endpoints and Express setup), `src/store.js` (in-memory data model and loan/book operations), `test/books.test.js` (testing patterns with `beforeEach` and `store.seed()`), `package.json` (dependencies and no testing framework beyond Node's built-in `test`), `README.md` (existing API surface).
