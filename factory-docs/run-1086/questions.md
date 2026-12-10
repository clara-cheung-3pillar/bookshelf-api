# Questions — run 1086

---

1. **Id parameter handling in `src/app.js`**
   In each of the three routes (`GET /books/:id` lines 12–16, `POST /books/:id/loans` lines 24–31, `POST /loans/:id/return` lines 33–37), what code runs between reading `req.params.id` and passing the value into the corresponding store function?

2. **Store behaviour for absent keys in `src/store.js`**
   `getBook` (line 31), `lend` (line 35), and `giveBack` (line 44) each look up an entry in a `Map` by id. What do these functions return when called with a key that has no matching entry in the `Map`, and which response code does `app.js` send back in each case?

3. **Other files and middleware in `src/`**
   Are there any files in `src/` beyond `app.js`, `store.js`, and `server.js`, and does `app.js` register any Express middleware other than `express.json()`?

4. **HTTP-level test coverage for the three routes**
   `test/books.test.js` tests the store directly and `test/health.test.js` tests the `/health` endpoint over HTTP. Do either file contain HTTP-level tests for `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return`, and what HTTP methods does the `get()` helper in `health.test.js` support?

5. **Loan id versus book id in `src/store.js`**
   `POST /loans/:id/return` passes `:id` as a loan id to `store.giveBack`, while the other two routes pass it as a book id. How are loan ids and book ids generated (counter, starting value, type), and are the two id sequences kept in separate `Map` instances?

---

## Sources

- Helix documents: none found (`list_solution_documents_tool` returned an empty list).
- Knowledge graph: answered file inventory, line counts, and the test command (`node --test test/`). Language labels showed `.js` files classified as TypeScript, so file reads were used to confirm actual content.
- Files read: `src/app.js`, `src/store.js`, `src/server.js`, `test/books.test.js`, `test/health.test.js`, `package.json`.
