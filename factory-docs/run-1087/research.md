# Research — run 1087

---

## Q1. Where is `req.params.id` converted to a number for the three affected routes?

Each of the three routes performs the `Number()` conversion independently, inline, with no shared middleware or helper function.

From `src/app.js`:

```js
// GET /books/:id  (line 13)
const book = store.getBook(Number(req.params.id));

// POST /books/:id/loans  (line 27)
const result = store.lend(Number(req.params.id), borrower);

// POST /loans/:id/return  (line 34)
const result = store.giveBack(Number(req.params.id));
```

There is no shared conversion utility. The call `Number(req.params.id)` appears three times, once per route handler, all in `src/app.js`.

Sources: `src/app.js` (lines 13, 27, 34).

---

## Q2. What values can `Number()` produce from a URL parameter string, and how does `Map.get()` behave with those results?

URL parameters always arrive as strings. The table below covers every category mentioned in the question.

| Input string | `Number(input)` | `Map.get(result)` against the store maps |
|---|---|---|
| Non-numeric (e.g. `"abc"`) | `NaN` | `undefined` — no key `NaN` is ever stored |
| Fractional (e.g. `"1.5"`) | `1.5` | `undefined` — all stored keys are integers starting at 1 |
| Zero (`"0"`) | `0` | `undefined` — IDs start at 1 |
| Negative integer (e.g. `"-1"`) | `-1` | `undefined` — no negative keys are ever stored |
| Empty string (`""`) | `0` | `undefined` — same as zero case |
| Whitespace only (e.g. `"  "`) | `0` | `undefined` — same as zero case |
| Valid positive integer (e.g. `"2"`) | `2` | the stored object if that ID exists, otherwise `undefined` |

**How Map keys are set in the store:**

```js
// src/store.js  lines 20-23
function addBook({ title, author, year }) {
  const book = { id: nextBookId++, title, author, year, available: true };
  books.set(book.id, book);   // key is a positive integer
  return book;
}
```

```js
// src/store.js  lines 39-40
const loan = { id: nextLoanId++, bookId, borrower, lentAt: new Date().toISOString(), returnedAt: null };
loans.set(loan.id, loan);   // key is a positive integer
```

`nextBookId` and `nextLoanId` both start at `1`, so stored keys are `1, 2, 3, …`. JavaScript's `Map` uses the SameValueZero algorithm for key lookup, which does consider `NaN === NaN`; however, because no `NaN` key is ever inserted, `Map.get(NaN)` still returns `undefined`.

Downstream effect in each function:
- `getBook`: `books.get(id)` → `undefined` → `undefined ?? null` → `null` (route returns 404).
- `lend`: `books.get(bookId)` → `undefined` → `!book` branch fires → returns `{ error: 'not_found' }` (route returns 404).
- `giveBack`: `loans.get(loanId)` → `undefined` → `!loan` branch fires → returns `{ error: 'not_found' }` (route returns 404).

Sources: `src/store.js` (lines 3–4, 20–23, 34–41, 44–49); `src/app.js` (lines 13–15, 27–30, 34–36).

---

## Q3. Do any of `getBook`, `lend`, or `giveBack` in `store.js` validate or constrain the id argument before calling `Map.get()`?

None of them do. Each passes the argument directly to `Map.get()` without any guard.

```js
// src/store.js  line 31
function getBook(id) {
  return books.get(id) ?? null;
}
```

```js
// src/store.js  lines 34-41
function lend(bookId, borrower) {
  const book = books.get(bookId);   // no prior check on bookId
  if (!book) return { error: 'not_found' };
  ...
}
```

```js
// src/store.js  lines 44-49
function giveBack(loanId) {
  const loan = loans.get(loanId);   // no prior check on loanId
  if (!loan || loan.returnedAt) return { error: 'not_found' };
  ...
}
```

No `typeof`, `Number.isInteger()`, range check, or any other constraint exists in any of the three functions before the `Map.get()` call.

Sources: `src/store.js` (lines 30–32, 34–42, 44–50).

---

## Q4. What HTTP-level test coverage exists today for the three affected routes?

There is **no HTTP-level test coverage** for `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return`.

**`test/books.test.js`** — store-layer unit tests only. It imports `../src/store` directly and never creates an HTTP server or makes HTTP requests. Its three tests are:

- `'lists the seeded books'` — calls `store.listBooks()`
- `'lends an available book once'` — calls `store.lend()` and checks `error: 'unavailable'`
- `'returning a loan makes the book available again'` — calls `store.lend()` and `store.giveBack()`

**`test/health.test.js`** — the only file that starts a real HTTP server (`createApp().listen(0, ...)`). It defines a `get()` helper that makes real HTTP requests, but all three tests target only `GET /health`:

- `'GET /health returns 200 with status ok (AC-1, AC-2)'`
- `'GET /health body.uptimeSeconds is a finite non-negative number (AC-3)'`
- `'GET /health body.bookCount equals store length (AC-4)'`

No test file sends an HTTP request to `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return`.

Sources: `test/books.test.js` (all 22 lines); `test/health.test.js` (all 47 lines).

---

## Q5. What are all the error values that `store.giveBack` can return?

`giveBack` has exactly one error return path, producing one possible error value: `'not_found'`.

```js
// src/store.js  lines 44-49
function giveBack(loanId) {
  const loan = loans.get(loanId);
  if (!loan || loan.returnedAt) return { error: 'not_found' };
  loan.returnedAt = new Date().toISOString();
  books.get(loan.bookId).available = true;
  return { loan };
}
```

The condition `!loan || loan.returnedAt` triggers the error return under two distinct circumstances:

1. **Loan does not exist** — `loans.get(loanId)` returns `undefined` (falsy), so `!loan` is `true`. This covers any `loanId` that was never stored: unknown IDs, `NaN`, `0`, negative numbers, fractional numbers, etc.
2. **Loan already returned** — `loan` exists but `loan.returnedAt` is a non-null ISO timestamp string (truthy), meaning the loan was previously returned.

In both cases the returned object is `{ error: 'not_found' }`. The `error` property can only ever equal the string `'not_found'`; there are no other error branches and no thrown exceptions within this function. The route handler in `src/app.js` (line 35) tests only `if (result.error)`, which catches both conditions.

Sources: `src/store.js` (lines 44–50); `src/app.js` (line 35).

---

## Sources

### Helix documents
No Helix solution documents exist for this repository (`list_solution_documents_tool` returned an empty list). No document answered any question.

### Knowledge-graph queries
- `MATCH (f:File) WHERE NOT f:Tombstone RETURN f.path, f.language, f.lines ORDER BY f.path` — confirmed the four source/test files and their line counts (graph state: commit `57bf038`, main). The graph provided file names and sizes but no method-level detail; all content was drawn from reading the files directly.

### Files read
| File | Questions answered |
|---|---|
| `src/app.js` | Q1, Q2, Q4, Q5 |
| `src/store.js` | Q2, Q3, Q5 |
| `test/books.test.js` | Q4 |
| `test/health.test.js` | Q4 |

### What could not be found
Nothing material was absent. All five questions were answered fully from the four files above. No external dependencies, middleware, or additional test files related to the three routes were found.
