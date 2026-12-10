# Plan — run 1086

Implements the fix described in `design.md`, delivered in three slices as laid out in
`structure.md`. Each slice ends in a fully passing `CI=true npm test` run.

---

## Slice 1: Validate book id on GET /books/:id

### Goal

Introduce the `requirePositiveIntId(resourceName)` middleware factory and wire it into
`GET /books/:id`. Create the new test file with lifecycle helpers and five tests for this
route.

### Files to change

| File | Action |
|---|---|
| `src/app.js` | Add factory function; add middleware to GET route |
| `test/id-validation.test.js` | Create new file |

### Step-by-step changes

#### 1. `src/app.js` — add the middleware factory

Directly above the first route registration (`app.get('/books', ...)`), insert the
following function:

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

**Predicate rationale**:
- `Number('abc')` → `NaN` → `Number.isInteger(NaN)` is `false` → 400 ✓
- `Number('1.5')` → `1.5` → not an integer → 400 ✓
- `Number('-1')` → `-1` → integer but `< 1` → 400 ✓
- `Number('0')` → `0` → integer but `< 1` → 400 ✓
- `Number('9999')` → `9999` → integer `>= 1` → `next()` ✓

#### 2. `src/app.js` — register middleware on GET /books/:id

Change:

```js
app.get('/books/:id', (req, res) => {
```

to:

```js
app.get('/books/:id', requirePositiveIntId('book'), (req, res) => {
```

No other change to the route handler body.

#### 3. `test/id-validation.test.js` — create file

The file must:

1. **Require** `node:test`, `node:assert`, `node:http`, `../src/store`, and
   `../src/app` (`createApp`).
2. **`before` hook**: call `createApp().listen(0, cb)` to bind on a random port;
   capture `baseUrl` from `server.address().port`. Do **not** call `store.seed()` —
   the store starts empty, which is correct (all large ids are absent).
3. **`after` hook**: call `server.close(resolve)`.
4. **`get(path)` helper**: wrap `http.get(baseUrl + path, ...)`, accumulate body
   chunks, resolve with `{ status, body }` where `body` is `JSON.parse`d.
5. **`post(path, body)` helper**: use `http.request` with `method: 'POST'`,
   `Content-Type: application/json`, write `JSON.stringify(body)`, then resolve with
   `{ status, body }`.
6. **Five tests for `GET /books/:id`**:

```js
// invalid ids — must all return 400 with the correct message
test('GET /books/abc returns 400', async () => {
  const { status, body } = await get('/books/abc');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/1.5 returns 400', async () => {
  const { status, body } = await get('/books/1.5');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/-1 returns 400', async () => {
  const { status, body } = await get('/books/-1');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/0 returns 400', async () => {
  const { status, body } = await get('/books/0');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

// well-formed id that matches nothing — must still return 404
test('GET /books/9999 returns 404', async () => {
  const { status } = await get('/books/9999');
  assert.equal(status, 404);
});
```

### Verification

```
CI=true npm test
```

All pre-existing tests in `books.test.js` and `health.test.js` continue to pass. The five
new tests in `id-validation.test.js` pass. If the factory is omitted or the middleware is
not wired to the route, the four 400-expecting tests fail (they receive 404 instead).

---

## Slice 2: Validate book id on POST /books/:id/loans

### Goal

Wire `requirePositiveIntId('book')` into `POST /books/:id/loans` and add five tests for
that route to the existing test file.

### Files to change

| File | Action |
|---|---|
| `src/app.js` | Add middleware to POST /books/:id/loans route |
| `test/id-validation.test.js` | Add five tests |

### Step-by-step changes

#### 1. `src/app.js` — register middleware on POST /books/:id/loans

Change:

```js
app.post('/books/:id/loans', (req, res) => {
```

to:

```js
app.post('/books/:id/loans', requirePositiveIntId('book'), (req, res) => {
```

No other change to the route handler body. The middleware short-circuits before the
`borrower` check, so invalid ids return 400 regardless of whether a borrower is supplied.

#### 2. `test/id-validation.test.js` — add five tests for POST /books/:id/loans

Append to the existing file (after the GET block):

```js
// POST /books/:id/loans — invalid ids must return 400 (middleware fires before body check)
test('POST /books/abc/loans returns 400', async () => {
  const { status, body } = await post('/books/abc/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/1.5/loans returns 400', async () => {
  const { status, body } = await post('/books/1.5/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/-1/loans returns 400', async () => {
  const { status, body } = await post('/books/-1/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/0/loans returns 400', async () => {
  const { status, body } = await post('/books/0/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

// well-formed id that matches nothing — must still return 404
// A valid borrower must be sent so the handler reaches the store lookup.
test('POST /books/9999/loans returns 404', async () => {
  const { status } = await post('/books/9999/loans', { borrower: 'Alice' });
  assert.equal(status, 404);
});
```

**Note on the 404 test**: the route handler checks `borrower` before it calls
`store.lend`. If the POST body omits the borrower the handler returns 400 "borrower is
required" before reaching the store. Supplying `{ borrower: 'Alice' }` ensures the handler
reaches `store.lend(9999, 'Alice')`, which returns `{ error: 'not_found' }`, triggering
the 404 response.

### Verification

```
CI=true npm test
```

All previous tests continue to pass. The five new tests pass. If the middleware is not
added to this route, the four 400-expecting tests fail.

---

## Slice 3: Validate loan id on POST /loans/:id/return

### Goal

Wire `requirePositiveIntId('loan')` into `POST /loans/:id/return` and add five tests for
that route to the existing test file.

### Files to change

| File | Action |
|---|---|
| `src/app.js` | Add middleware to POST /loans/:id/return route |
| `test/id-validation.test.js` | Add five tests |

### Step-by-step changes

#### 1. `src/app.js` — register middleware on POST /loans/:id/return

Change:

```js
app.post('/loans/:id/return', (req, res) => {
```

to:

```js
app.post('/loans/:id/return', requirePositiveIntId('loan'), (req, res) => {
```

No other change to the route handler body. This route uses `'loan'` (not `'book'`) as the
resource name, producing the distinct message `"loan id must be a positive whole number"`.

#### 2. `test/id-validation.test.js` — add five tests for POST /loans/:id/return

Append to the existing file (after the POST /books/:id/loans block):

```js
// POST /loans/:id/return — invalid ids must return 400
test('POST /loans/abc/return returns 400', async () => {
  const { status, body } = await post('/loans/abc/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/1.5/return returns 400', async () => {
  const { status, body } = await post('/loans/1.5/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/-1/return returns 400', async () => {
  const { status, body } = await post('/loans/-1/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/0/return returns 400', async () => {
  const { status, body } = await post('/loans/0/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

// well-formed id that matches nothing — must still return 404
test('POST /loans/9999/return returns 404', async () => {
  const { status } = await post('/loans/9999/return', {});
  assert.equal(status, 404);
});
```

**Note on the 404 test**: `POST /loans/:id/return` has no body requirements; the handler
calls `store.giveBack(9999)` directly. Since no loan with id 9999 exists, the store
returns `{ error: 'not_found' }` and the route responds 404. An empty body `{}` is passed
to satisfy the `post()` helper's signature; it is not used by the handler.

### Verification

```
CI=true npm test
```

All fifteen new tests (five per slice) and all pre-existing tests pass. After this slice
the full acceptance criteria are met:

- `GET /books/:id` → 400 for invalid ids, 404 for absent valid ids ✓
- `POST /books/:id/loans` → 400 for invalid ids, 404 for absent valid ids ✓
- `POST /loans/:id/return` → 400 for invalid ids, 404 for absent valid ids ✓
- Regression tests fail on the unpatched code, pass after the fix ✓
- `store.js` and `server.js` are untouched ✓
