# Work tree — run 1086

Three slices, one per affected route. Each slice ends in a fully passing `CI=true npm test`
run. The middleware factory introduced in Slice 1 is reused unchanged in Slices 2 and 3.

---

## Slice 1: Validate book id on GET /books/:id

### Tasks

1. **`src/app.js`** — Directly above the first route registration (`app.get('/books', ...)`),
   insert the `requirePositiveIntId(resourceName)` middleware factory:

   ```js
   function requirePositiveIntId(resourceName) {
     return function (req, res, next) {
       const n = Number(req.params.id);
       if (!Number.isInteger(n) || n < 1) {
         return res.status(400).json({
           error: `${resourceName} id must be a positive whole number`,
         });
       }
       next();
     };
   }
   ```

2. **`src/app.js`** — Wire the middleware into `GET /books/:id`:

   Change `app.get('/books/:id', (req, res) => {`
   to `app.get('/books/:id', requirePositiveIntId('book'), (req, res) => {`

3. **`test/id-validation.test.js`** — Create new file with:
   - `before` hook: `createApp().listen(0, cb)` on a random port; store `baseUrl`; do **not** call `store.seed()`.
   - `after` hook: `server.close(resolve)`.
   - `get(path)` helper: wraps `http.get`, resolves `{ status, body }` with `JSON.parse`d body.
   - `post(path, body)` helper: uses `http.request` with `method: 'POST'` and `Content-Type: application/json`.
   - Five tests for `GET /books/:id`:
     - `GET /books/abc returns 400` — expects `status 400`, `body.error === 'book id must be a positive whole number'`
     - `GET /books/1.5 returns 400` — expects `status 400`, `body.error === 'book id must be a positive whole number'`
     - `GET /books/-1 returns 400` — expects `status 400`, `body.error === 'book id must be a positive whole number'`
     - `GET /books/0 returns 400` — expects `status 400`, `body.error === 'book id must be a positive whole number'`
     - `GET /books/9999 returns 404` — expects `status 404` (well-formed id, absent book)

### Gate test

```
CI=true npm test
```

All pre-existing tests in `books.test.js` and `health.test.js` pass. All five new tests in
`id-validation.test.js` pass. **This gate must pass before Slice 2 starts.**

---

## Slice 2: Validate book id on POST /books/:id/loans

### Tasks

1. **`src/app.js`** — Wire the middleware into `POST /books/:id/loans`:

   Change `app.post('/books/:id/loans', (req, res) => {`
   to `app.post('/books/:id/loans', requirePositiveIntId('book'), (req, res) => {`

2. **`test/id-validation.test.js`** — Append five tests for `POST /books/:id/loans`:
   - `POST /books/abc/loans returns 400` — body `{ borrower: 'Alice' }`, expects `status 400`, `body.error === 'book id must be a positive whole number'`
   - `POST /books/1.5/loans returns 400` — body `{ borrower: 'Alice' }`, expects `status 400`, `body.error === 'book id must be a positive whole number'`
   - `POST /books/-1/loans returns 400` — body `{ borrower: 'Alice' }`, expects `status 400`, `body.error === 'book id must be a positive whole number'`
   - `POST /books/0/loans returns 400` — body `{ borrower: 'Alice' }`, expects `status 400`, `body.error === 'book id must be a positive whole number'`
   - `POST /books/9999/loans returns 404` — body `{ borrower: 'Alice' }`, expects `status 404` (borrower supplied so handler reaches the store; store returns not_found → 404)

### Gate test

```
CI=true npm test
```

All ten tests in `id-validation.test.js` (five from Slice 1, five new) and all pre-existing
tests pass. **This gate must pass before Slice 3 starts.**

---

## Slice 3: Validate loan id on POST /loans/:id/return

### Tasks

1. **`src/app.js`** — Wire the middleware into `POST /loans/:id/return`:

   Change `app.post('/loans/:id/return', (req, res) => {`
   to `app.post('/loans/:id/return', requirePositiveIntId('loan'), (req, res) => {`

   Note: resource name is `'loan'` (not `'book'`), producing the distinct message
   `"loan id must be a positive whole number"`.

2. **`test/id-validation.test.js`** — Append five tests for `POST /loans/:id/return`:
   - `POST /loans/abc/return returns 400` — body `{}`, expects `status 400`, `body.error === 'loan id must be a positive whole number'`
   - `POST /loans/1.5/return returns 400` — body `{}`, expects `status 400`, `body.error === 'loan id must be a positive whole number'`
   - `POST /loans/-1/return returns 400` — body `{}`, expects `status 400`, `body.error === 'loan id must be a positive whole number'`
   - `POST /loans/0/return returns 400` — body `{}`, expects `status 400`, `body.error === 'loan id must be a positive whole number'`
   - `POST /loans/9999/return returns 404` — body `{}`, expects `status 404` (no loan 9999; store returns not_found → 404)

### Gate test

```
CI=true npm test
```

All fifteen tests in `id-validation.test.js` and all pre-existing tests pass. After this
gate the full acceptance criteria are met: all three routes return 400 for invalid ids and
404 for valid-but-absent ids.
