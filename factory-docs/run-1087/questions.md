# Technical questions — run 1087

Questions about the current code as it stands today.

---

1. **Where does id parsing happen in `app.js`?**
   Each of the three route handlers (`GET /books/:id`, `POST /books/:id/loans`,
   `POST /loans/:id/return`) converts `req.params.id` with `Number()` inline at
   the handler level. Is there any shared middleware or helper already in the
   codebase that participates in id handling across those routes?

2. **What does `Number(req.params.id)` produce for non-numeric and out-of-range inputs?**
   What does `Number()` return for a non-numeric string such as `'abc'`, for a
   decimal such as `'1.5'`, for `'-1'`, and for `'0'`? How does the store's
   `Map.get()` behave when called with each of those values?

3. **Do the store functions perform any id validation of their own?**
   `getBook(id)` calls `books.get(id) ?? null`; `lend(bookId, borrower)` calls
   `books.get(bookId)`; `giveBack(loanId)` calls `loans.get(loanId)`. Do any of
   these functions inspect or constrain the id value before the lookup?

4. **What is the current test coverage for the three affected HTTP routes?**
   `test/books.test.js` tests the store layer directly (no HTTP server).
   `test/health.test.js` spins up a real server but only targets `/health`. Are
   there any existing HTTP-level tests for `GET /books/:id`,
   `POST /books/:id/loans`, or `POST /loans/:id/return`?

5. **How does `POST /loans/:id/return` handle the result from `store.giveBack`?**
   The handler checks `if (result.error)` and returns 404. `store.giveBack`
   returns `{ error: 'not_found' }` for both a missing loan id and an
   already-returned loan. Is `'not_found'` the only error value that `giveBack`
   can currently return?

---

**Sources:** No Helix solution documents exist for this repository. The
knowledge graph (commit `57bf038`, main) identified the source files
(`src/app.js`, `src/store.js`) and test files (`test/books.test.js`,
`test/health.test.js`) but contained no detail beyond file names and line
counts. All content is drawn from reading those four files directly.
