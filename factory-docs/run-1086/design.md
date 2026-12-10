# Design — run 1086

Issue: `GET /books/:id`, `POST /books/:id/loans`, and `POST /loans/:id/return` return 404
instead of 400 when the id is not a positive whole number.

---

## 1. Current state

### Repository layout

```
src/
  app.js      51 lines  — Express app factory (createApp)
  store.js    53 lines  — in-memory Map store
  server.js    7 lines  — binds app to port 3000
test/
  books.test.js         — store unit tests (no HTTP server)
  health.test.js        — HTTP tests for GET /health only
```

### Six routes in app.js

| Method | Path | Notes |
|--------|------|-------|
| GET    | /books | list all |
| GET    | /books/:id | affected |
| POST   | /books | create |
| POST   | /books/:id/loans | affected |
| POST   | /loans/:id/return | affected |
| GET    | /health | health check |

### How the three affected routes handle the id today

Each route applies only a bare `Number()` cast to `req.params.id` and passes the result
directly to the store with no further validation.

```js
// GET /books/:id
const book = store.getBook(Number(req.params.id));
if (!book) return res.status(404).json({ error: 'Book not found' });

// POST /books/:id/loans
const result = store.lend(Number(req.params.id), borrower);
if (result.error === 'not_found') return res.status(404).json({ error: 'Book not found' });

// POST /loans/:id/return
const result = store.giveBack(Number(req.params.id));
if (result.error) return res.status(404).json({ error: 'Loan not found' });
```

### Why bad ids silently produce 404

`Number('abc')` → `NaN`. `Number('1.5')` → `1.5`. `Number('-1')` → `-1`. `Number('0')` → `0`.
None of these values are keys in the `books` or `loans` Maps (counters start at 1 and produce
positive integers). `Map.get(NaN|1.5|-1|0)` returns `undefined`. The store treats `undefined`
as "not found" and the route handler sends 404.

### Error response shape in use today

All existing error responses use the same JSON shape:

```json
{ "error": "<description>" }
```

Examples from `app.js`:
- 400 `{ "error": "borrower is required" }`
- 400 `{ "error": "title and author are required" }`
- 404 `{ "error": "Book not found" }`
- 404 `{ "error": "Loan not found" }`
- 409 `{ "error": "Book is already on loan" }`

### Test coverage gap

`test/books.test.js` calls store functions directly; it starts no HTTP server and does not
test any route. `test/health.test.js` has HTTP-level tests but only for `GET /health`. Its
`get()` helper (wrapping `http.get`) supports GET only; there is no `post()` helper. None of
the three affected routes have any HTTP-level test today.

### Middleware inventory

`app.use(express.json())` is the only middleware registered. There are no routers, no error
handlers, and no per-route middleware.

---

## 2. Desired end state

- `GET /books/:id` and `POST /books/:id/loans` return
  `400 { "error": "book id must be a positive whole number" }` when `:id` is not a positive
  whole number.
- `POST /loans/:id/return` returns
  `400 { "error": "loan id must be a positive whole number" }` under the same condition.
- Inputs that must trigger 400 on all three routes: `abc`, `1.5`, `-1`, `0` (and anything
  similar).
- A well-formed id that matches nothing continues to return 404, unchanged.
- Three new HTTP-level regression tests (one per route) fail on the current code and pass
  after the fix.

---

## 3. Design decisions

### 3.1 Shared validation middleware, not per-handler guards

**Decision**: add a single middleware factory `requirePositiveIntId(resourceName)` and register
the returned middleware as the first per-route argument on the three affected routes.

```js
function requirePositiveIntId(resourceName) {
  return (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        error: `${resourceName} id must be a positive whole number`,
      });
    }
    next();
  };
}

app.get('/books/:id',         requirePositiveIntId('book'), (req, res) => { ... });
app.post('/books/:id/loans',  requirePositiveIntId('book'), (req, res) => { ... });
app.post('/loans/:id/return', requirePositiveIntId('loan'), (req, res) => { ... });
```

**Why**: the reviewer explicitly asked for the rule written once and shared. Per-route Express
middleware is the idiomatic way to do this in an app that already registers routes directly on
`app` with no router. The alternative — a plain helper function called at the top of each
handler — still requires the `res.status(400).json(...)` line in all three places, so only the
boolean test is shared; that is not fully DRY. The factory approach puts both the predicate
and the 400 response in a single function, while the `resourceName` argument lets the two book
routes and the loan route each produce a contextually accurate message (see Decision 3.3).

**Why not a global `app.use` guard**: only three of the six routes require this check, and they
take ids of two different kinds (book vs loan). A global guard would need to inspect the route
pattern to decide whether to validate and which label to use, adding complexity that per-route
registration avoids entirely.

### 3.2 Validation predicate: `Number.isInteger(id) && id >= 1`

**Decision**: use `Number.isInteger(Number(req.params.id)) && Number(...) >= 1`.

| Input | `Number(x)` | `isInteger` | `>= 1` | Result |
|-------|------------|-------------|--------|--------|
| `abc`  | `NaN`  | false | — | 400 ✓ |
| `1.5`  | `1.5`  | false | — | 400 ✓ |
| `-1`   | `-1`   | true  | false | 400 ✓ |
| `0`    | `0`    | true  | false | 400 ✓ |
| `1`    | `1`    | true  | true  | pass ✓ |
| `42`   | `42`   | true  | true  | pass ✓ |

`Number.isInteger` returns false for `NaN`, `Infinity`, and all non-integers, covering all the
required invalid inputs without special-casing any of them.

**Why not a regex**: a regex like `/^\d+$/` also works, but the predicate must stay
consistent with how the store keys are generated — JavaScript numbers from post-increment of an
integer counter. `Number.isInteger` tests exactly the right property.

### 3.3 Error message text

**Decision**: use two distinct messages, one per id type:

| Routes | Message |
|---|---|
| `GET /books/:id`, `POST /books/:id/loans` | `"book id must be a positive whole number"` |
| `POST /loans/:id/return` | `"loan id must be a positive whole number"` |

The `:id` on the loan return route is a loan id; the `:id` on the two book routes is a book id.
Using a generic `"id must be a positive whole number"` would not tell the client *which* kind of
id it got wrong. The `resourceName` parameter to the factory ('book' or 'loan') is interpolated
into the message, so the validation logic lives in one place while the label differs per route.

The wording "must be a positive whole number" matches the issue description and is
self-describing for API consumers.

### 3.4 Error response shape

**Decision**: `{ "error": "<message>" }` — the same shape already used by every other error in
the API. No new envelope, no `code` field, no `field` field.

### 3.5 Validation order for POST /books/:id/loans

Currently the handler checks `borrower` from the request body before passing the id to the
store. After the change, `requirePositiveIntId` runs first (it is the first middleware in the
chain), so an invalid id returns 400 before the body is inspected.

This is correct: an invalid id is a structural problem with the URL itself. A missing body
field is a payload problem. URL first is the natural processing order and consistent with how
HTTP status codes are assigned.

### 3.6 New test file: `test/id-validation.test.js`

**Decision**: add a new file rather than extending `health.test.js` or `books.test.js`.

`books.test.js` has no HTTP infrastructure at all. `health.test.js` has it but is scoped to
one endpoint and lacks a `post()` helper. A dedicated file keeps the concerns separated,
mirrors the structure already established, and means the new tests do not alter existing test
files (reducing review noise).

The new file will:
- Start the app on a random port (`:0`), following the pattern in `health.test.js`.
- Define a `get(path)` helper and a `post(path, body)` helper using Node's built-in `http`.
- Include one `test()` block per route per invalid input (or parameterised across invalid inputs)
  confirming status 400 and the correct `body.error` message:
  `'book id must be a positive whole number'` for `GET /books/:id` and `POST /books/:id/loans`,
  `'loan id must be a positive whole number'` for `POST /loans/:id/return`.
- Include one `test()` block per route confirming that a large valid id (e.g. 9999) still
  returns 404, not 400 — proving the validation gate does not absorb not-found cases.

---

## 4. Existing patterns the change follows

| Pattern | Where it exists today | How the change follows it |
|---------|-----------------------|---------------------------|
| `{ "error": "..." }` JSON shape | Every error in `app.js` | New 400 uses the same shape |
| Per-route middleware via second argument | Not yet used, but the express pattern is established | `requirePositiveIntId` is the first arg after the path |
| `express.json()` as the only `app.use` | `app.js` line 6 | No new global middleware added |
| `before`/`after` + `createApp().listen(0, ...)` | `health.test.js` lines 10–18 | New test file copies the same setup |
| `http.get` / `JSON.parse` helper | `health.test.js` lines 20–28 | New test file adds a matching `post` helper |
| Node built-in test runner (`node:test`, `node:assert`) | Both test files | New test file uses same imports |

---

## 5. Risks

### 5.1 Space-padded ids pass validation

`Number(' 2 ')` = `2`, which is a valid integer ≥ 1. `requirePositiveIntId` would let it
through. In practice, path parameters in Express are URL-decoded, so a literal space would only
arrive as `%20` in the URL and decode to a space — giving `' 2 '`. Whether to reject this is
out of scope for this issue (the acceptance criteria list `abc`, `1.5`, `-1`, `0` as the cases).
No action needed; noted for awareness.

### 5.2 Integer overflow for very large ids

`Number('9007199254740993')` = `9007199254740992` (loss of precision at the 64-bit float
boundary). `Number.isInteger(9007199254740992)` is `true` and `>= 1`, so it passes validation
and is forwarded to the store as a numeric key. The store will not find it (the in-memory Maps
are small) and will return 404. This is the correct observable behaviour; no data is corrupted.
Not a practical risk for this application.

### 5.3 Validation order change on POST /books/:id/loans

Before the fix, sending `POST /books/abc/loans` without a body returns 400 `borrower is
required` (the borrower check runs first). After the fix it returns 400
`book id must be a positive whole number`. Both are 400; the client-visible status code does not
change. API consumers who inspect the error message text may notice the difference. This is
acceptable and correct.

### 5.4 No change to the store

The store is not changed. `getBook`, `lend`, and `giveBack` will continue to accept any value
their callers pass. The validation sits exclusively in `app.js`. This is intentional: the store
is an internal module and its callers are trusted; it does not need to duplicate the check.

### 5.5 Test infrastructure duplication

`health.test.js` and the new `test/id-validation.test.js` both define a local `get()` helper
with identical implementations. This duplication is minor and consistent with the project's
current pattern of keeping test files self-contained. Extracting a shared `test/helpers.js`
would be a separate, optional refactor.

---

## Files changed

| File | Change |
|------|--------|
| `src/app.js` | Add `requirePositiveIntId(resourceName)` middleware factory; register the returned middleware on the three affected routes |
| `test/id-validation.test.js` | New file: HTTP-level regression tests for the three routes |

No changes to `src/store.js`, `src/server.js`, or the existing test files.
