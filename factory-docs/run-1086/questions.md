# Questions — run 1086

Technical questions about the current code that must be answered before a fix is designed.

---

1. **Id conversion and guard in `src/app.js`**
   Each of the three affected routes (`GET /books/:id` lines 12–16, `POST /books/:id/loans` lines 24–31, `POST /loans/:id/return` lines 33–37) calls `Number(req.params.id)` and passes the result directly into a store function. Is there any branch or check between that conversion and the store call that tests whether the value is a positive whole number, or does the raw converted value go straight to the store with no further validation?

2. **Store behaviour with `NaN` and non-positive numbers in `src/store.js`**
   `getBook` (line 31), `lend` (line 35), and `giveBack` (line 44) each look up an entry in a `Map` using the id. What do these functions return when the id is `NaN` (the result of `Number('abc')`) or a valid number such as `0` or `-1` that has no matching key — specifically, which code path is taken and what value is returned to the caller in `app.js`?

3. **Additional source files or middleware in `src/`**
   Are there any files in `src/` other than `app.js`, `store.js`, and `server.js` — for example a shared validation helper, an Express error handler registered with four arguments `(err, req, res, next)`, or any other middleware — through which requests to the three routes pass?

4. **Existing HTTP-level test coverage for the three routes**
   `test/books.test.js` tests the store directly and `test/health.test.js` tests the `/health` HTTP endpoint using a local `get()` helper. Do either file include HTTP-level tests for `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return`? Does the `get()` helper in `health.test.js` support sending `POST` requests with a body?

5. **Loan id versus book id in `src/store.js`**
   `POST /loans/:id/return` passes `:id` as a **loan** id to `store.giveBack`, while the other two routes use it as a **book** id. How are loan ids generated and stored (counter, type, starting value) compared with book ids, and do the two `Map` instances share any key space?

---

## Sources

- Helix documents: none found (`list_solution_documents_tool` returned an empty list).
- Knowledge graph: answered file inventory, line counts, and the test command (`node --test test/`). Language labels showed `.js` files classified as TypeScript, so file reads were used to confirm actual content.
- Files read: `src/app.js`, `src/store.js`, `src/server.js`, `test/books.test.js`, `test/health.test.js`, `package.json`.
