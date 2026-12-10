# Technical questions — run 1087

Questions about the current code that must be answered before designing the fix
for non-numeric `:id` values returning 404 instead of 400.

---

1. **Where does id parsing happen in `app.js`?**
   Each of the three affected route handlers (`GET /books/:id`,
   `POST /books/:id/loans`, `POST /loans/:id/return`) converts `req.params.id`
   with `Number()` inline at the handler level. Is there any shared middleware
   or helper already in the codebase that could be used as an injection point
   for a centralised validation step, or would each handler need to be changed
   individually?

2. **What does `Number(req.params.id)` produce for the invalid inputs listed in
   the acceptance criteria, and how does that interact with the store's `Map`
   lookups?**
   Specifically: what does `Number()` return for a non-numeric string such as
   `'abc'`, for a decimal such as `'1.5'`, for `'-1'`, and for `'0'` — and
   given that `store.getBook`, `store.lend`, and `store.giveBack` all call
   `Map.get()` directly with that value, what does `Map.get()` return in each
   case?

3. **Do the store functions perform any id validation of their own?**
   Looking at `store.js`: `getBook(id)` calls `books.get(id) ?? null`;
   `lend(bookId, borrower)` calls `books.get(bookId)`; `giveBack(loanId)`
   calls `loans.get(loanId)`. Do any of these functions check that the id is a
   positive whole number before attempting the lookup, or do they treat all
   values uniformly?

4. **What is the current test coverage for the three affected HTTP routes?**
   `test/books.test.js` tests the store layer directly (no HTTP server).
   `test/health.test.js` spins up a real server and makes HTTP requests, but
   only targets `/health`. Are there any existing HTTP-level tests for
   `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return` that
   a regression test would sit alongside?

5. **How does `POST /loans/:id/return` distinguish a "loan not found" result
   from other store errors?**
   In `app.js` the handler checks `if (result.error)` and returns 404 with
   `'Loan not found'`. In `store.js`, `giveBack` returns
   `{ error: 'not_found' }` for both a missing loan id and an already-returned
   loan. Is `'not_found'` the only error value that `giveBack` can currently
   return, and does the route need to treat a bad-id case differently from a
   genuinely missing loan?

---

**Sources:** No Helix solution documents exist for this repository. The
knowledge graph (commit `57bf038`, main) identified the source files
(`src/app.js`, `src/store.js`) and test files (`test/books.test.js`,
`test/health.test.js`) but contained no detail beyond file names and line
counts. All answers above are drawn from reading those four files directly.
