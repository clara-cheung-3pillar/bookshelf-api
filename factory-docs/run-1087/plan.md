# Plan — run 1087

Three vertical slices, one per affected route. Each slice is independently runnable and testable. Slices 2 and 3 depend on the `isPositiveInt` helper introduced in Slice 1.

---

## Slice 1: Validate id on GET /books/:id

### Files changed
- `src/app.js` — add `isPositiveInt` helper; add guard in `GET /books/:id` handler
- `test/routes.test.js` — new file; server lifecycle, `get()` helper, 5 tests

### Implementation steps

**1. Add `isPositiveInt` helper to `src/app.js`**

Insert the following module-scoped function immediately before the `createApp` function definition (after the `require` lines at the top):

```js
function isPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1;
}
```

This function will be reused by all three route handlers (Slices 1–3).

**2. Add the 400 guard to the `GET /books/:id` handler in `src/app.js`**

The handler currently reads:

```js
app.get('/books/:id', (req, res) => {
  const book = store.getBook(Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});
```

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

The two lines after the guard are unchanged.

**3. Create `test/routes.test.js`**

Create the file from scratch. It must contain:

- **Imports** — `node:test` (`test`, `before`, `after`), `node:assert`, `node:http`, `../src/store`, `../src/app` (`createApp`)
- **Module-level state** — `let server;` and `let baseUrl;`
- **`before` hook** — calls `store.seed()`, starts `createApp().listen(0, ...)`, captures `baseUrl` from `server.address().port`, resolves the promise when the server is listening
- **`after` hook** — calls `server.close(resolve)` inside a Promise
- **`get(path)` helper** — sends an HTTP GET to `${baseUrl}${path}` via `node:http`, buffers the response body, resolves `{ status: res.statusCode, body: JSON.parse(body) }`
- **5 tests** (all `async`):

  ```
  test('GET /books/:id returns 400 for id "abc"')
    → { status, body } = await get('/books/abc')
    → assert.equal(status, 400)
    → assert.equal(body.error, 'book id must be a positive whole number')

  test('GET /books/:id returns 400 for id "1.5"')
    → await get('/books/1.5')
    → assert 400 + same error message

  test('GET /books/:id returns 400 for id "-1"')
    → await get('/books/-1')
    → assert 400 + same error message

  test('GET /books/:id returns 400 for id "0"')
    → await get('/books/0')
    → assert 400 + same error message

  test('GET /books/:id returns 404 for valid absent id "9999"')
    → await get('/books/9999')
    → assert.equal(status, 404)
    → assert.equal(body.error, 'Book not found')
  ```

The 404 test confirms that a well-formed id that is simply absent still returns 404 (not 400), verifying the guard does not break the existing not-found path.

### Verification

```
CI=true npm test
```

All 5 new tests in `test/routes.test.js` must pass. The existing tests in `test/books.test.js` and `test/health.test.js` must continue to pass.

---

## Slice 2: Validate id on POST /books/:id/loans

### Files changed
- `src/app.js` — add guard in `POST /books/:id/loans` handler
- `test/routes.test.js` — add `post()` helper and 5 tests

### Implementation steps

**1. Add the 400 guard to the `POST /books/:id/loans` handler in `src/app.js`**

The handler currently reads:

```js
app.post('/books/:id/loans', (req, res) => {
  const { borrower } = req.body ?? {};
  if (!borrower) return res.status(400).json({ error: 'borrower is required' });
  const result = store.lend(Number(req.params.id), borrower);
  if (result.error === 'not_found') return res.status(404).json({ error: 'Book not found' });
  if (result.error === 'unavailable') return res.status(409).json({ error: 'Book is already on loan' });
  res.status(201).json(result.loan);
});
```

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

Append the helper after the existing `get()` function. It sends an HTTP POST with a JSON body using `node:http`, buffers the response, and resolves `{ status: res.statusCode, body: JSON.parse(body) }`:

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

Append after the Slice 1 tests:

```
test('POST /books/:id/loans returns 400 for id "abc"')
  → { status, body } = await post('/books/abc/loans', { borrower: 'Alice' })
  → assert.equal(status, 400)
  → assert.equal(body.error, 'book id must be a positive whole number')

test('POST /books/:id/loans returns 400 for id "1.5"')
  → await post('/books/1.5/loans', { borrower: 'Alice' })
  → assert 400 + same error message

test('POST /books/:id/loans returns 400 for id "-1"')
  → await post('/books/-1/loans', { borrower: 'Alice' })
  → assert 400 + same error message

test('POST /books/:id/loans returns 400 for id "0"')
  → await post('/books/0/loans', { borrower: 'Alice' })
  → assert 400 + same error message

test('POST /books/:id/loans returns 404 for valid absent id "9999"')
  → await post('/books/9999/loans', { borrower: 'Alice' })
  → assert.equal(status, 404)
  → assert.equal(body.error, 'Book not found')
```

Each invalid-id test passes a valid `borrower` value so that the borrower check (which runs after the id guard) does not interfere with the assertion.

### Verification

```
CI=true npm test
```

All 10 tests in `test/routes.test.js` (5 from Slice 1 + 5 new) must pass. All prior tests must still pass.

---

## Slice 3: Validate id on POST /loans/:id/return

### Files changed
- `src/app.js` — add guard in `POST /loans/:id/return` handler
- `test/routes.test.js` — add 5 tests

### Implementation steps

**1. Add the 400 guard to the `POST /loans/:id/return` handler in `src/app.js`**

The handler currently reads:

```js
app.post('/loans/:id/return', (req, res) => {
  const result = store.giveBack(Number(req.params.id));
  if (result.error) return res.status(404).json({ error: 'Loan not found' });
  res.json(result.loan);
});
```

Insert the id validation guard as the very first statement, before the `store.giveBack` call:

```js
app.post('/loans/:id/return', (req, res) => {
  if (!isPositiveInt(req.params.id))
    return res.status(400).json({ error: 'loan id must be a positive whole number' });
  const result = store.giveBack(Number(req.params.id));
  if (result.error) return res.status(404).json({ error: 'Loan not found' });
  res.json(result.loan);
});
```

Note: the error message uses `"loan id"`, not `"book id"`, because this route identifies a loan. `isPositiveInt` is the same helper from Slice 1. All lines after the guard are unchanged.

**2. Add 5 tests to `test/routes.test.js`**

Append after the Slice 2 tests. This slice reuses the `post()` helper added in Slice 2:

```
test('POST /loans/:id/return returns 400 for id "abc"')
  → { status, body } = await post('/loans/abc/return', {})
  → assert.equal(status, 400)
  → assert.equal(body.error, 'loan id must be a positive whole number')

test('POST /loans/:id/return returns 400 for id "1.5"')
  → await post('/loans/1.5/return', {})
  → assert 400 + same error message

test('POST /loans/:id/return returns 400 for id "-1"')
  → await post('/loans/-1/return', {})
  → assert 400 + same error message

test('POST /loans/:id/return returns 400 for id "0"')
  → await post('/loans/0/return', {})
  → assert 400 + same error message

test('POST /loans/:id/return returns 404 for valid absent id "9999"')
  → await post('/loans/9999/return', {})
  → assert.equal(status, 404)
  → assert.equal(body.error, 'Loan not found')
```

The 404 test passes a loan id (`9999`) that is well-formed but absent from the store, confirming `giveBack` returns an error and the handler responds with 404 unchanged.

### Verification

```
CI=true npm test
```

All 15 tests in `test/routes.test.js` (5 + 5 + 5) must pass. All prior tests must still pass. This is the full suite verification for the complete fix.
