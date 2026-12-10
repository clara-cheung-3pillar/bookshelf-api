# Research — run 1086

---

## 1. Id parameter handling in `src/app.js`

In all three routes the only transformation applied to `req.params.id` before it is passed to the store is a cast to `Number`. No validation, NaN check, or sanitisation is performed.

**`GET /books/:id` (lines 12–16)**

```js
const book = store.getBook(Number(req.params.id));
```

`req.params.id` (a string) is wrapped in `Number()` and the result is passed directly to `store.getBook`.

**`POST /books/:id/loans` (lines 24–31)**

```js
const { borrower } = req.body ?? {};
if (!borrower) return res.status(400).json({ error: 'borrower is required' });
const result = store.lend(Number(req.params.id), borrower);
```

A `borrower` body-field check runs first; then `Number(req.params.id)` is passed to `store.lend`. No id validation occurs beyond the cast.

**`POST /loans/:id/return` (lines 33–37)**

```js
const result = store.giveBack(Number(req.params.id));
```

`req.params.id` is cast with `Number()` and passed directly to `store.giveBack`. There is no body parsing or other pre-processing for this route.

Sources: `src/app.js`

---

## 2. Store behaviour for absent keys in `src/store.js`

**`getBook(id)` (line 31)**

```js
function getBook(id) {
  return books.get(id) ?? null;
}
```

When `id` has no entry in `books`, `Map.get()` returns `undefined`; the nullish-coalescing operator converts that to `null`. Back in `app.js` line 14:

```js
if (!book) return res.status(404).json({ error: 'Book not found' });
```

`null` is falsy, so the response is **HTTP 404** `{ "error": "Book not found" }`.

**`lend(bookId, borrower)` (lines 35–36)**

```js
const book = books.get(bookId);
if (!book) return { error: 'not_found' };
```

When `bookId` is absent, `Map.get()` returns `undefined` (falsy), so the function returns `{ error: 'not_found' }`. Back in `app.js` line 28:

```js
if (result.error === 'not_found') return res.status(404).json({ error: 'Book not found' });
```

Response is **HTTP 404** `{ "error": "Book not found" }`.

**`giveBack(loanId)` (lines 45–46)**

```js
const loan = loans.get(loanId);
if (!loan || loan.returnedAt) return { error: 'not_found' };
```

When `loanId` is absent, `Map.get()` returns `undefined` (falsy), so the function returns `{ error: 'not_found' }`. (The same path is taken if the loan exists but has already been returned.) Back in `app.js` line 35:

```js
if (result.error) return res.status(404).json({ error: 'Loan not found' });
```

Response is **HTTP 404** `{ "error": "Loan not found" }`.

Sources: `src/store.js`, `src/app.js`

---

## 3. Other files and middleware in `src/`

The graph query for all non-tombstone files confirms exactly three files in `src/`:

| File | Lines |
|------|-------|
| `src/app.js` | 51 |
| `src/store.js` | 53 |
| `src/server.js` | 7 |

Confirmed by `ls /workspace/repo/src`: `app.js`, `server.js`, `store.js` only.

Middleware registered in `app.js`: **one entry only**:

```js
app.use(express.json());
```

No other `app.use()`, router, or middleware calls appear in the file. The five routes (`GET /books`, `GET /books/:id`, `POST /books`, `POST /books/:id/loans`, `POST /loans/:id/return`, `GET /health`) are registered directly on `app` with no additional per-route middleware.

Sources: graph query (file inventory), `src/app.js`

---

## 4. HTTP-level test coverage for the three routes

**`test/books.test.js`**

All three tests call store functions directly — no HTTP server is started:

```js
test('lists the seeded books', () => {
  assert.equal(store.listBooks().length, 4);
});
test('lends an available book once', () => { ... store.lend(1, 'sam') ... });
test('returning a loan makes the book available again', () => { ... store.lend(2, 'sam') ... });
```

There are no HTTP-level tests for `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return` in this file.

**`test/health.test.js`**

Three HTTP tests all target `GET /health` only:

- `'GET /health returns 200 with status ok (AC-1, AC-2)'`
- `'GET /health body.uptimeSeconds is a finite non-negative number (AC-3)'`
- `'GET /health body.bookCount equals store length (AC-4)'`

There are no HTTP-level tests for `GET /books/:id`, `POST /books/:id/loans`, or `POST /loans/:id/return` in this file either.

**`get()` helper in `health.test.js`**

```js
function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`${baseUrl}${path}`, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    }).on('error', reject);
  });
}
```

The helper uses Node's built-in `http.get()`, which issues only HTTP GET requests. It supports **GET only**; there is no `post()` counterpart defined in the file.

Sources: `test/books.test.js`, `test/health.test.js`

---

## 5. Loan id versus book id in `src/store.js`

**Separate counters and separate Maps**

```js
const books = new Map();
const loans = new Map();
let nextBookId = 1;
let nextLoanId = 1;
```

Book ids and loan ids are managed by **independent** counters (`nextBookId` and `nextLoanId`) and stored in **independent** `Map` instances (`books` and `loans`).

**Book id generation**

```js
function addBook({ title, author, year }) {
  const book = { id: nextBookId++, title, author, year, available: true };
  books.set(book.id, book);
  return book;
}
```

- Counter: `nextBookId`
- Starting value: `1` (reset to `1` by `seed()`)
- Type: JavaScript integer (number), assigned before post-increment
- Stored in: `books` Map

**Loan id generation**

```js
const loan = { id: nextLoanId++, bookId, borrower, lentAt: new Date().toISOString(), returnedAt: null };
loans.set(loan.id, loan);
```

- Counter: `nextLoanId`
- Starting value: `1` (reset to `1` by `seed()`)
- Type: JavaScript integer (number), assigned before post-increment
- Stored in: `loans` Map

Both sequences start at 1 and increment independently by 1 for each new record. After `seed()` runs, the `books` Map holds ids 1–4 and `loans` is empty; `nextLoanId` is reset to 1, so the first loan will also receive id 1 — a loan id of 1 and a book id of 1 coexist in separate Maps with no collision.

The `giveBack` lookup uses `loans.get(loanId)`, never touching `books`, and `getBook` uses `books.get(id)`, never touching `loans`, so the overlapping numeric ranges do not interfere.

Sources: `src/store.js`, `src/app.js`

---

## Sources

### Helix documents
No solution documents found (`list_solution_documents_tool` returned an empty list). No documents answered any question.

### Knowledge graph queries
- File inventory: `MATCH (f:File) WHERE NOT f:Tombstone RETURN f.path, f.name, f.language, f.lines ORDER BY f.path` — confirmed the three `src/` files and their line counts; confirmed the two `test/` files.

### Files read
| File | Questions answered |
|------|--------------------|
| `src/app.js` | 1, 2, 3, 4 (indirectly) |
| `src/store.js` | 2, 5 |
| `src/server.js` | 3 |
| `test/books.test.js` | 4 |
| `test/health.test.js` | 4 |

### What could not be found
Nothing material was absent. All five questions were answerable from the three source files and two test files in the repository.
