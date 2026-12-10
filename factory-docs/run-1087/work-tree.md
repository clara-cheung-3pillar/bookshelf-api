# Work tree — run 1087

Three branches, one per vertical slice. Each branch lists its tasks in order. The gate test that must pass before the next branch starts is marked at the bottom of each branch.

---

## Slice 1: Validate id on GET /books/:id

### Files changed
- `src/app.js` — add `isPositiveInt` helper; add 400 guard in `GET /books/:id` handler
- `test/routes.test.js` — new file; server lifecycle, `get()` helper, 5 tests

### Tasks

**1. Add `isPositiveInt` helper to `src/app.js`**

Insert the following module-scoped function immediately before the `createApp` function definition (after the `require` lines at the top):

```js
function isPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1;
}
```

This function is reused by all three route handlers (Slices 1–3).

**2. Add the 400 guard to the `GET /books/:id` handler in `src/app.js`**

Insert the validation guard as the very first statement inside the handler, before the `store.getBook` call:

```js
app.get('/books/:id', (req, res) => {
  if (!isPositiveInt(req.params.id))
    return res.status(400).json({ error: 'book id must be a positive whole number' });
  const book = store.getBook(Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});
```

**3. Create `test/routes.test.js`**

New file containing:

- **Imports** — `node:test` (`test`, `before`, `after`), `node:assert`, `node:http`, `../src/store`, `../src/app` (`createApp`)
- **Module-level state** — `let server;` and `let baseUrl;`
- **`before` hook** — calls `store.seed()`, starts `createApp().listen(0, ...)`, captures `baseUrl` from `server.address().port`
- **`after` hook** — calls `server.close(resolve)` inside a Promise
- **`get(path)` helper** — sends HTTP GET to `${baseUrl}${path}`, buffers response, resolves `{ status, body }`
- **5 tests**:
  - `GET /books/:id returns 400 for id "abc"` → assert status 400, error `'book id must be a positive whole number'`
  - `GET /books/:id returns 400 for id "1.5"` → assert status 400, same error message
  - `GET /books/:id returns 400 for id "-1"` → assert status 400, same error message
  - `GET /books/:id returns 400 for id "0"` → assert status 400, same error message
  - `GET /books/:id returns 404 for valid absent id "9999"` → assert status 404, error `'Book not found'`

### Gate test (must pass before Slice 2 starts)

```
CI=true npm test
```

All 5 tests in `test/routes.test.js` must pass. All existing tests in `test/books.test.js` and `test/health.test.js` must continue to pass.

---

## Slice 2: Validate id on POST /books/:id/loans

### Files changed
- `src/app.js` — add 400 guard in `POST /books/:id/loans` handler
- `test/routes.test.js` — add `post()` helper and 5 tests

### Tasks

**1. Add the 400 guard to the `POST /books/:id/loans` handler in `src/app.js`**

Insert the id validation guard as the very first statement, before the `borrower` extraction:

```js
app.post('/books/:id/loans', (req, res) => {
  if (!isPositiveInt(req.params.id))
    return res.status(400).json({ error: 'book id must be a positive whole number' });
  const { borrower } = req.body ?? {};
  if (!borrower) return res.status(400).json({ error: 'borrower is required' });
  const result = store.lend(Number(req.params.id), borrower);
  if (result.error === 'not_found') return res.status(404).json({ error: 'Book not found' });
  if (result.error === 'unavailable') return res.status(409).json({ error: 'Book is already on loan' });
  res.status(201).json(result.loan);
});
```

`isPositiveInt` is the helper already added in Slice 1. All lines after the guard are unchanged.

**2. Add `post(path, body)` helper to `test/routes.test.js`**

Append after the existing `get()` function:

```js
function post(path, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const options = {
      hostname: 'localhost',
      port: server.address().port,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}
```

**3. Add 5 tests to `test/routes.test.js`**

Append after the Slice 1 tests. Each invalid-id test passes a valid `borrower` so the borrower check does not interfere:

- `POST /books/:id/loans returns 400 for id "abc"` → `post('/books/abc/loans', { borrower: 'Alice' })` → assert status 400, error `'book id must be a positive whole number'`
- `POST /books/:id/loans returns 400 for id "1.5"` → assert status 400, same error message
- `POST /books/:id/loans returns 400 for id "-1"` → assert status 400, same error message
- `POST /books/:id/loans returns 400 for id "0"` → assert status 400, same error message
- `POST /books/:id/loans returns 404 for valid absent id "9999"` → `post('/books/9999/loans', { borrower: 'Alice' })` → assert status 404, error `'Book not found'`

### Gate test (must pass before Slice 3 starts)

```
CI=true npm test
```

All 10 tests in `test/routes.test.js` (5 from Slice 1 + 5 new) must pass. All prior tests must still pass.

---

## Slice 3: Validate id on POST /loans/:id/return

### Files changed
- `src/app.js` — add 400 guard in `POST /loans/:id/return` handler
- `test/routes.test.js` — add 5 tests

### Tasks

**1. Add the 400 guard to the `POST /loans/:id/return` handler in `src/app.js`**

Insert the id validation guard as the very first statement, before the `store.giveBack` call. Note: the error message uses `"loan id"`, not `"book id"`, because this route identifies a loan:

```js
app.post('/loans/:id/return', (req, res) => {
  if (!isPositiveInt(req.params.id))
    return res.status(400).json({ error: 'loan id must be a positive whole number' });
  const result = store.giveBack(Number(req.params.id));
  if (result.error) return res.status(404).json({ error: 'Loan not found' });
  res.json(result.loan);
});
```

`isPositiveInt` is the same helper from Slice 1. All lines after the guard are unchanged.

**2. Add 5 tests to `test/routes.test.js`**

Append after the Slice 2 tests. This slice reuses the `post()` helper added in Slice 2:

- `POST /loans/:id/return returns 400 for id "abc"` → `post('/loans/abc/return', {})` → assert status 400, error `'loan id must be a positive whole number'`
- `POST /loans/:id/return returns 400 for id "1.5"` → assert status 400, same error message
- `POST /loans/:id/return returns 400 for id "-1"` → assert status 400, same error message
- `POST /loans/:id/return returns 400 for id "0"` → assert status 400, same error message
- `POST /loans/:id/return returns 404 for valid absent id "9999"` → `post('/loans/9999/return', {})` → assert status 404, error `'Loan not found'`

### Gate test (full suite — this is the final slice)

```
CI=true npm test
```

All 15 tests in `test/routes.test.js` (5 + 5 + 5) must pass. All prior tests must still pass. This is the full suite verification for the complete fix.
