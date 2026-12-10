# Design — run 1087

GitHub issue: `A book or loan id that is not a number returns 404, not 400`

---

## 1. Current state

### Routes affected

Three routes in `src/app.js` accept an `:id` URL parameter:

| Route | Handler excerpt |
|---|---|
| `GET /books/:id` | `store.getBook(Number(req.params.id))` |
| `POST /books/:id/loans` | `store.lend(Number(req.params.id), borrower)` |
| `POST /loans/:id/return` | `store.giveBack(Number(req.params.id))` |

### How an invalid id reaches a 404 today

1. Express delivers the URL segment as a string (e.g. `"abc"`, `"1.5"`, `"-1"`, `"0"`).
2. Each handler calls `Number()` on it inline, independently. This produces:
   - `NaN` for non-numeric strings (`"abc"`, `""`).
   - A float for fractional strings (`1.5`).
   - `0` or a negative number for `"0"` and `"-1"`.
3. The resulting number is passed to the store function (`getBook`, `lend`, or `giveBack`), which calls `Map.get()` with that value.
4. The store's `Map` only holds positive-integer keys (`1, 2, 3, …`), so `Map.get()` always returns `undefined` for any of the above.
5. The route handler treats `undefined` / `null` the same way it treats a valid-but-missing id:
   - `GET /books/:id` → `404 { "error": "Book not found" }`
   - `POST /books/:id/loans` → `404 { "error": "Book not found" }`
   - `POST /loans/:id/return` → `404 { "error": "Loan not found" }`

### What is not validated

Neither `src/app.js` nor `src/store.js` checks whether the id is a positive whole number before the `Map.get()` call. The store functions (`getBook`, `lend`, `giveBack`) accept any value.

### Existing error response shape

The API already uses `{ "error": "<message>" }` for all error responses:

```js
// POST /books — existing 400 guard
if (!title || !author) return res.status(400).json({ error: 'title and author are required' });

// GET /books/:id — existing 404
res.status(404).json({ error: 'Book not found' });

// POST /books/:id/loans — existing 409
res.status(409).json({ error: 'Book is already on loan' });
```

### Existing test coverage

- `test/books.test.js` — unit tests against the store layer directly; no HTTP requests.
- `test/health.test.js` — HTTP tests against `GET /health` only. It starts a real server with `createApp().listen(0, ...)` and uses a `get()` helper built on `node:http`.

No HTTP test exists for any of the three affected routes.

---

## 2. Desired end state

For every route that accepts an `:id` parameter, an id that is not a positive whole number returns:

```
HTTP 400
{ "error": "book id must be a positive whole number" }   ← book routes
{ "error": "loan id must be a positive whole number" }   ← loan route
```

Positive whole number means: an integer ≥ 1 (so `0`, `-1`, `1.5`, `"abc"` all fail).

A well-formed id that passes validation but matches nothing in the store continues to return 404, unchanged.

---

## 3. Design decisions

### 3.1 Write the validation rule once, share it across the three routes

**Decision:** Add a small helper function inside `src/app.js`:

```js
function isPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1;
}
```

Each handler calls it before touching the store:

```js
// GET /books/:id
if (!isPositiveInt(req.params.id)) {
  return res.status(400).json({ error: 'book id must be a positive whole number' });
}
const book = store.getBook(Number(req.params.id));
...

// POST /books/:id/loans
if (!isPositiveInt(req.params.id)) {
  return res.status(400).json({ error: 'book id must be a positive whole number' });
}
const result = store.lend(Number(req.params.id), borrower);
...

// POST /loans/:id/return
if (!isPositiveInt(req.params.id)) {
  return res.status(400).json({ error: 'loan id must be a positive whole number' });
}
const result = store.giveBack(Number(req.params.id));
...
```

**Reason:** The rule — "id must be a positive whole number" — is identical for all three routes. Writing it once eliminates the risk of the three copies drifting apart. A module-level helper is the lightest possible shared construct that keeps all logic in a single file.

**Alternative considered:** A shared Express middleware (e.g. `app.param('id', ...)`) would also centralise the check. Rejected because it would apply to every route that uses `:id`, including any future routes where a different rule might be appropriate, and because the message would need to vary by route ("book id" vs. "loan id"), making middleware more awkward than a simple helper call.

### 3.2 Keep the change entirely in `src/app.js`; leave `src/store.js` unchanged

**Decision:** Do not add validation to the store functions.

**Reason:** The store is a dumb data layer. Its contract is to look up a key in a Map; it makes no claim about which callers are allowed to pass which values. HTTP input validation belongs in the HTTP layer (`src/app.js`). Keeping the store free of HTTP concerns also means the existing store-layer unit tests in `test/books.test.js` need no changes.

### 3.3 Use the existing error response shape

**Decision:** Return `{ "error": "..." }` with a plain English message, exactly as every other error in the API does.

**Reason:** Consistency with the existing pattern. No new shape, no new field names, nothing for callers to learn.

### 3.4 Name the id in the error message

**Decision:** Use `"book id must be a positive whole number"` on `GET /books/:id` and `POST /books/:id/loans`, and `"loan id must be a positive whole number"` on `POST /loans/:id/return`.

**Reason:** When a client receives 400, the message should identify which parameter is wrong. Both book routes share the same noun ("book id"); the loan route uses "loan id".

### 3.5 Use `Number.isInteger(n) && n >= 1` as the predicate

**Decision:** Convert the string to a number with `Number()` and test with `Number.isInteger()` and a range check.

**Reason:**
- `Number.isInteger()` rejects `NaN`, `Infinity`, and floats (including `1.5`).
- The `>= 1` range check rejects `0` and negatives.
- The combination correctly passes `"1"`, `"42"` and correctly rejects `"0"`, `"-1"`, `"1.5"`, `"abc"`, `""`, `"  "`.

| Input | `Number()` | `isInteger` | `>= 1` | Result |
|---|---|---|---|---|
| `"abc"` | `NaN` | false | — | 400 |
| `"1.5"` | `1.5` | false | — | 400 |
| `"0"` | `0` | true | false | 400 |
| `"-1"` | `-1` | true | false | 400 |
| `""` | `0` | true | false | 400 |
| `"1"` | `1` | true | true | passes |
| `"999"` | `999` | true | true | passes |

### 3.6 Add HTTP-level regression tests for the three routes

**Decision:** Add a new test file `test/routes.test.js` following the pattern established by `test/health.test.js` (real server on a random port, `node:http` for requests, `node:test` / `node:assert`).

Each of the three routes gets tests for:
- One invalid id from each failure category (`"abc"`, `"1.5"`, `"-1"`, `"0"`): expect 400 with the correct error message.
- A valid-looking id that is simply absent from the store (e.g. `"9999"`): expect 404.

The tests are designed so that they fail against the current code (before the fix) and pass after.

**Reason:** No HTTP coverage exists today for these three routes. Adding it at the same time as the fix ensures the regression tests are present from the moment the fix ships, and that the fix can be verified by running the suite.

---

## 4. Existing patterns the change follows

| Pattern | Where it exists today | How this change follows it |
|---|---|---|
| Inline 400 guard before business logic | `POST /books`: `if (!title \|\| !author) return res.status(400).json(...)` | Same structure: guard at the top of the handler, `return` early |
| `{ "error": "..." }` response shape | Every error response in `src/app.js` | Same shape, same field name |
| HTTP tests with real server on port 0 | `test/health.test.js` | `test/routes.test.js` uses identical `before`/`after` lifecycle and the same `get()` / `post()` helpers |
| `node:test` and `node:assert` | `test/health.test.js`, `test/books.test.js` | New test file uses the same built-in test runner |

---

## 5. Risks

### 5.1 Legitimate large integer ids (low risk)

`Number.isInteger()` returns `true` for numbers beyond JavaScript's safe-integer range (> 2^53 − 1). Such values would pass validation but `Map.get()` would not find them, so the response would be 404 — the correct behaviour. No real store would hold that many records, so this is theoretical.

### 5.2 Accidentally changing 404 behaviour for valid ids (low risk)

The guard fires only when the id fails the predicate. Any string that `Number.isInteger(Number(s)) && Number(s) >= 1` returns `true` for continues on the existing code path, unchanged. The existing 404 for a valid-but-absent id is unaffected.

### 5.3 String `"1.0"` (low risk, explicit decision)

`Number("1.0")` is `1`, and `Number.isInteger(1)` is `true`, so `"1.0"` would pass validation and reach the store. This is consistent with the issue's requirement: `"1.0"` is a string representation of a positive whole number. If the team prefers to reject it, the predicate can be tightened to `!/^\d+$/.test(s)`, but that is not required by the acceptance criteria.

### 5.4 No change to `store.js` leaves it theoretically callable with bad ids (accepted)

The store remains unguarded. Any code that calls `store.getBook(NaN)` directly would still silently get `null`. This is an accepted trade-off: the store is an internal module, and HTTP validation in the app layer is the right boundary for this codebase's size.

---

## 6. Files to change

| File | Change |
|---|---|
| `src/app.js` | Add `isPositiveInt` helper; add guard at the top of the three affected route handlers |
| `test/routes.test.js` | New file: HTTP-level regression tests for the three routes |

`src/store.js`, `test/books.test.js`, and `test/health.test.js` are unchanged.
