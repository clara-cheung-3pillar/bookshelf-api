# Technical questions — run 1087

Questions about the current code as it stands today.

---

1. **Where is `req.params.id` converted to a number for the three affected routes?**
   Is that conversion handled once in a shared location, or does each of
   `GET /books/:id`, `POST /books/:id/loans`, and `POST /loans/:id/return`
   perform it independently?

2. **What values can `Number()` produce from a URL parameter string, and how does `Map.get()` behave with those results?**
   URL parameters always arrive as strings. What does `Number()` produce for
   strings that are non-numeric, fractional, or represent non-positive integers?
   For each category of result, what does the store's `Map.get()` return?

3. **Do any of `getBook`, `lend`, or `giveBack` in `store.js` validate or constrain the id argument before calling `Map.get()`?**

4. **What HTTP-level test coverage exists today for the three affected routes?**
   `test/books.test.js` exercises the store layer directly (no server).
   `test/health.test.js` starts a real server but only targets `/health`. Are
   there any existing HTTP-level tests for `GET /books/:id`,
   `POST /books/:id/loans`, or `POST /loans/:id/return`?

5. **What are all the error values that `store.giveBack` can return?**
   Under what conditions does `giveBack` return an object with an `error`
   property, and what values can that property take?

---

**Sources:** No Helix solution documents exist for this repository. The
knowledge graph (commit `57bf038`, main) identified the source files
(`src/app.js`, `src/store.js`) and test files (`test/books.test.js`,
`test/health.test.js`) but contained no detail beyond file names and line
counts. All content is drawn from reading those four files directly.
