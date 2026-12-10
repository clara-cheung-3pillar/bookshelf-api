Return 400 for non-positive-integer book and loan ids

## Problem

`GET /books/:id`, `POST /books/:id/loans`, and `POST /loans/:id/return` all silently coerce the URL parameter with `Number()` and pass the result straight to the store. Because the store's `Map` only holds positive-integer keys, any input that does not produce one — `"abc"` → `NaN`, `"1.5"` → `1.5`, `"-1"` → `-1`, `"0"` → `0` — results in `Map.get()` returning `undefined`, which the handlers treat as "not found" and return 404. The request is actually malformed, so the correct status is 400.

## Design decisions

**Single shared predicate.** A module-scoped `isPositiveInt(value)` helper is added to `src/app.js`:

```js
function isPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1;
}
```

`Number.isInteger` rejects `NaN`, `Infinity`, and all floats (including `1.5`). The `>= 1` range check rejects `0` and negatives. The function is called once per handler, before any store interaction.

**Validation stays in the HTTP layer.** `src/store.js` and `test/books.test.js` are untouched. The store is a dumb data structure; HTTP input validation belongs in `src/app.js`.

**Error response shape.** Existing pattern — `{ "error": "..." }` — is reused unchanged. The message names the parameter: `"book id must be a positive whole number"` on the two book routes, `"loan id must be a positive whole number"` on the return route.

**`"1.0"` is accepted.** `Number("1.0")` is `1`, which passes the predicate. The issue only names `abc`, `1.5`, `-1`, `0` as bad inputs; this edge case is out of scope.

## Slices

Three vertical slices were implemented and gated, one per route.

### Slice 1 — `GET /books/:id`

- `src/app.js`: Added `isPositiveInt` helper; inserted 400 guard as the first statement of the handler.
- `test/routes.test.js` (new file): server lifecycle (`before`/`after` with `store.seed()` and `listen(0)`), `get()` HTTP helper, 5 tests: four invalid ids → 400, one absent valid id (`"9999"`) → 404.

Gate: all 5 new tests pass alongside the 6 pre-existing tests.

### Slice 2 — `POST /books/:id/loans`

- `src/app.js`: 400 guard inserted before the `borrower` extraction, so an invalid id returns 400 regardless of whether a borrower was supplied.
- `test/routes.test.js`: Added `post()` HTTP helper; 5 tests with the same id categories (each invalid-id test passes `{ borrower: "Alice" }` so the borrower check does not interfere).

Gate: 10 new tests pass.

### Slice 3 — `POST /loans/:id/return`

- `src/app.js`: 400 guard inserted before `store.giveBack`; message says `"loan id"` (not `"book id"`).
- `test/routes.test.js`: 5 tests reusing the existing `post()` helper; `"9999"` → 404 `"Loan not found"` confirms the existing not-found path is unbroken.

Gate (full suite): 15 new tests + 6 pre-existing = 21 pass, 0 fail.

## What to review first

1. **`isPositiveInt` predicate** in `src/app.js` — verify the `Number.isInteger(n) && n >= 1` combination covers every category the issue names and nothing legitimate is rejected.
2. **Error message wording** — `"book id must be a positive whole number"` vs `"loan id must be a positive whole number"`. If the team prefers a single uniform message, that is a one-line change.
3. **`test/routes.test.js`** — the new file follows `test/health.test.js` exactly (real server on port 0, `node:http`, `node:test`). The `"9999"` case in each slice confirms that the 404 path for well-formed absent ids is unbroken.

## Assumptions

- `isPositiveInt` lives in `src/app.js` (not extracted to a separate module) — the codebase's current size does not warrant a utility module.
- `"1.0"` is intentionally accepted — only the inputs named in the issue are required to be rejected.
- The error message distinguishes `"book id"` from `"loan id"` for the return route.
- `src/store.js`, `test/books.test.js`, and `test/health.test.js` are unchanged.
