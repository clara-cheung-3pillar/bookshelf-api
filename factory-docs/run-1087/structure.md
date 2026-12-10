# Structure — run 1087

Three vertical slices, one per affected route. Each slice modifies `src/app.js` and adds to `test/routes.test.js`. Slices 2 and 3 reuse the `isPositiveInt` helper introduced in Slice 1.

---

## Slice 1: Validate id on GET /books/:id

### src/app.js

```js
// New module-scoped helper (reused by all three route handlers)
function isPositiveInt(value) → boolean

// Changed — new 400 early-return inserted before the store call
app.get('/books/:id', handler)
// 400 { error: 'book id must be a positive whole number' }  if !isPositiveInt(req.params.id)  ← new
// 404 { error: 'Book not found' }                           if book is null                   (unchanged)
// 200 book                                                   otherwise                         (unchanged)
```

### test/routes.test.js (new file)

```js
// Server lifecycle — shared across all slices
before() → void   // store.seed(); createApp().listen(0, …); capture baseUrl
after()  → void   // server.close()

// HTTP helper
function get(path: string) → Promise<{ status: number, body: object }>

// Tests
test('GET /books/:id returns 400 for id "abc"')
test('GET /books/:id returns 400 for id "1.5"')
test('GET /books/:id returns 400 for id "-1"')
test('GET /books/:id returns 400 for id "0"')
test('GET /books/:id returns 404 for valid absent id "9999"')
```

Test: `CI=true npm test`

---

## Slice 2: Validate id on POST /books/:id/loans

### src/app.js

```js
// Changed — new 400 early-return inserted before the borrower check and store call
// isPositiveInt is unchanged from Slice 1
app.post('/books/:id/loans', handler)
// 400 { error: 'book id must be a positive whole number' }  if !isPositiveInt(req.params.id)  ← new
// 400 { error: 'borrower is required' }                     if !borrower                      (unchanged)
// 404 { error: 'Book not found' }                           if not_found                      (unchanged)
// 409 { error: 'Book is already on loan' }                  if unavailable                    (unchanged)
// 201 loan                                                   otherwise                         (unchanged)
```

### test/routes.test.js

```js
// HTTP helper (added)
function post(path: string, body: object) → Promise<{ status: number, body: object }>

// Tests (added)
test('POST /books/:id/loans returns 400 for id "abc"')
test('POST /books/:id/loans returns 400 for id "1.5"')
test('POST /books/:id/loans returns 400 for id "-1"')
test('POST /books/:id/loans returns 400 for id "0"')
test('POST /books/:id/loans returns 404 for valid absent id "9999"')
```

Test: `CI=true npm test`

---

## Slice 3: Validate id on POST /loans/:id/return

### src/app.js

```js
// Changed — new 400 early-return inserted before the store call
// isPositiveInt is unchanged from Slice 1
app.post('/loans/:id/return', handler)
// 400 { error: 'loan id must be a positive whole number' }  if !isPositiveInt(req.params.id)  ← new
// 404 { error: 'Loan not found' }                           if error                          (unchanged)
// 200 loan                                                   otherwise                         (unchanged)
```

### test/routes.test.js

```js
// Tests (added)
test('POST /loans/:id/return returns 400 for id "abc"')
test('POST /loans/:id/return returns 400 for id "1.5"')
test('POST /loans/:id/return returns 400 for id "-1"')
test('POST /loans/:id/return returns 400 for id "0"')
test('POST /loans/:id/return returns 404 for valid absent id "9999"')
```

Test: `CI=true npm test`
