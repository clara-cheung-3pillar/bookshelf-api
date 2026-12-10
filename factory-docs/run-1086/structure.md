# Structure — run 1086

Two files change. The fix is delivered in three slices, one per affected route. Each slice ends
in a fully working, independently testable state. The middleware factory introduced in Slice 1 is
reused without modification in Slices 2 and 3.

---

## Slice 1: Validate book id on GET /books/:id

### `src/app.js` (changed)

```js
// new middleware factory — declared once, before the route registrations
function requirePositiveIntId(resourceName: string): (req, res, next) => void

// route registration — middleware added as second argument
app.get('/books/:id', requirePositiveIntId('book'), (req, res) => { ... })
```

### `test/id-validation.test.js` (new)

```js
// server lifecycle
before(): Promise<void>   // createApp().listen(0, ...) on a random port
after(): Promise<void>    // server.close()

// HTTP helpers
function get(path: string): Promise<{ status: number; body: object }>
function post(path: string, body: object): Promise<{ status: number; body: object }>

// GET /books/:id — invalid ids return 400
test('GET /books/abc returns 400 book id must be a positive whole number')
test('GET /books/1.5 returns 400 book id must be a positive whole number')
test('GET /books/-1 returns 400 book id must be a positive whole number')
test('GET /books/0 returns 400 book id must be a positive whole number')

// GET /books/:id — well-formed id that matches nothing still returns 404
test('GET /books/9999 returns 404')
```

Test: `CI=true npm test`

---

## Slice 2: Validate book id on POST /books/:id/loans

### `src/app.js` (changed)

```js
// route registration — middleware added as second argument
app.post('/books/:id/loans', requirePositiveIntId('book'), (req, res) => { ... })
```

### `test/id-validation.test.js` (changed)

```js
// POST /books/:id/loans — invalid ids return 400
test('POST /books/abc/loans returns 400 book id must be a positive whole number')
test('POST /books/1.5/loans returns 400 book id must be a positive whole number')
test('POST /books/-1/loans returns 400 book id must be a positive whole number')
test('POST /books/0/loans returns 400 book id must be a positive whole number')

// POST /books/:id/loans — well-formed id that matches nothing still returns 404
test('POST /books/9999/loans returns 404')
```

Test: `CI=true npm test`

---

## Slice 3: Validate loan id on POST /loans/:id/return

### `src/app.js` (changed)

```js
// route registration — middleware added as second argument
app.post('/loans/:id/return', requirePositiveIntId('loan'), (req, res) => { ... })
```

### `test/id-validation.test.js` (changed)

```js
// POST /loans/:id/return — invalid ids return 400
test('POST /loans/abc/return returns 400 loan id must be a positive whole number')
test('POST /loans/1.5/return returns 400 loan id must be a positive whole number')
test('POST /loans/-1/return returns 400 loan id must be a positive whole number')
test('POST /loans/0/return returns 400 loan id must be a positive whole number')

// POST /loans/:id/return — well-formed id that matches nothing still returns 404
test('POST /loans/9999/return returns 404')
```

Test: `CI=true npm test`
