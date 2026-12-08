# Research: GET /loans/overdue

## 1. Data model — `dueAt` field on loans

**Current state:** The `dueAt` field does **not exist** in the current codebase. Issue #22 is a dependency that must add it first.

**Current loan structure** (from `src/store.js`, lines 39):
```javascript
const loan = { id: nextLoanId++, bookId, borrower, lentAt: new Date().toISOString(), returnedAt: null };
```

**Current `lentAt` behavior:**
- `lentAt` is set at loan creation time (line 39: `lentAt: new Date().toISOString()`)
- It is an ISO timestamp string (result of `new Date().toISOString()`)
- Example value from tests: when `lend()` is called, the loan captures the current moment as a string

**How `dueAt` will be determined:** Issue #22 must specify this. The questions file notes it is a dependency; the codebase currently has no `dueAt` field, no loan duration constant, and no calculation logic.

**Sources:**
- Code inspection: `src/store.js` lines 34-42 (the `lend()` function that creates loans)
- Dependency note: qrspi/questions.md states "Depends on #22 (a loan needs a `dueAt` before it can be late)"

---

## 2. Loan data structure — book title inclusion

**Current loan fields** (from `src/store.js`, line 39):
```javascript
{ id: nextLoanId++, bookId, borrower, lentAt: new Date().toISOString(), returnedAt: null }
```

**Loans do NOT store a denormalized copy of the title.** They reference only `bookId`.

**Book lookup is available** via the existing `getBook()` function (line 30-31):
```javascript
function getBook(id) {
  return books.get(id) ?? null;
}
```

**Current endpoint response pattern:**
In `src/app.js`, the `POST /books/:id/loans` endpoint (lines 24-31) returns the loan object directly:
```javascript
app.post('/books/:id/loans', (req, res) => {
  // ...
  res.status(201).json(result.loan);
});
```

**Book structure** (from `src/store.js`, line 21):
```javascript
const book = { id: nextBookId++, title, author, year, available: true };
```

**Available implementation patterns:**
1. The endpoint could call `store.getBook(loan.bookId)` to fetch the title at response time
2. Or a new store function could denormalize the title into the loan at creation time

**Current practice:** No endpoint yet performs this enrichment for loans. The endpoint returns loan objects as-is from the store.

**Sources:**
- Code inspection: `src/store.js` lines 34-42 (loan creation), lines 20-24 (book structure), lines 30-31 (book lookup)
- Code inspection: `src/app.js` lines 24-31 (current loan endpoint pattern)

---

## 3. Store API — filtering and listing loans

**Current store exports** (from `src/store.js`, line 52):
```javascript
module.exports = { seed, addBook, listBooks, getBook, lend, giveBack };
```

**No `listLoans()` function exists.**

**Loans are stored in a module-scoped Map** (line 3):
```javascript
const loans = new Map();
```

**Loans are NOT publicly listed.** They are only accessible indirectly:
- Returned from `lend()` (line 39-41)
- Returned from `giveBack()` (line 44-50)

**Current filtering capability:** The store provides no filtering, sorting, or listing functions for loans.

**Decision point for endpoint implementation:**
1. Add a new `listLoans()` store function that returns all loans, then filter in the endpoint
2. Add a new `listOverdueLoans(now)` store function that handles all logic internally

The existing pattern is thin store functions (e.g., `listBooks()` just returns all books, line 26-28), suggesting the first approach would be more consistent.

**Sources:**
- Code inspection: `src/store.js` lines 1-6 (module state), line 52 (exports), lines 34-50 (available loan operations)
- Code inspection: `src/app.js` (no loan listing endpoint exists)

---

## 4. Time source for comparison

**Current approach in the store:** Direct `new Date()` calls are used throughout.

**Examples:**
- Line 39 in `src/store.js`: `lentAt: new Date().toISOString()`
- Line 47 in `src/store.js`: `loan.returnedAt = new Date().toISOString()`

**Testing approach observed:**
- Tests in `test/books.test.js` use `beforeEach(() => store.seed())` (line 5) to reset state
- No test currently mocks or controls time
- No `store.setNow()` or time injection mechanism exists

**Testing constraint from acceptance criteria:** "The tests set the clock; they do not wait."

This means tests must be able to control what "now" means without calling `new Date()` for real time, and without delays.

**Current lack of support:** There is no injectable time in the codebase; all calls use `new Date()` directly. This must be added to support the testing requirement.

**Sources:**
- Code inspection: `src/store.js` lines 39, 47 (time source usage)
- Code inspection: `test/books.test.js` lines 1-21 (testing patterns)
- Acceptance criteria: "The tests set the clock; they do not wait"

---

## 5. Sorting order — most overdue first

**Current sort behavior:** The store provides no sorting. 

- `listBooks()` returns `[...books.values()]` (line 27, insertion order from Map)
- No endpoint implements any sort order

**Interpretation of "most overdue first":**
- Acceptance criteria: "returns... the most overdue first"
- "Most overdue" means the loan whose `dueAt` is earliest (furthest in the past)
- Sort key: `dueAt` ascending (oldest due date first)

**Examples:**
- Loan A: `dueAt: 2024-01-01` → more overdue
- Loan B: `dueAt: 2024-12-31` → less overdue (but still past "now")
- Result order: [A, B]

**Current implementation:** No sorting logic exists. Must be added to the endpoint or a new store function.

**Sources:**
- Code inspection: `src/store.js` lines 26-28 (listBooks, no sort)
- Acceptance criteria: "the most overdue first"

---

## 6. API pattern — GET /loans vs GET /loans/overdue

**Current endpoint patterns** (from `src/app.js`):

| Endpoint | Pattern |
|----------|---------|
| `GET /books` | Top-level collection |
| `GET /books/:id` | Top-level item |
| `POST /books/:id/loans` | Nested under book (sub-collection creation) |
| `POST /loans/:id/return` | Top-level item action |
| `GET /health` | Top-level query |

**Loan endpoints:**
- Lines 24-31: `POST /books/:id/loans` — lend a book (nested under the book)
- Lines 33-37: `POST /loans/:id/return` — return a loan (top-level, addressed by loan ID)

**Pattern inconsistency:** Lending is nested (action on book), but returning is top-level (action on loan).

**No `/loans` listing endpoint exists.**

**Precedent for specialized reads:** The endpoint pattern includes `GET /health` (line 39-45), which is a filtered/aggregated view, not a standard CRUD read. This suggests `/loans/overdue` as a filtered read is consistent with the existing style.

**Decision:** `GET /loans/overdue` as a top-level endpoint (not nested under books) is consistent with how `/loans/:id/return` is structured. It queries loans directly, not books.

**Sources:**
- Code inspection: `src/app.js` lines 8-45 (all current endpoints)
- README.md lines 15-21 (endpoint documentation)

---

## 7. Testing — clock control

**Current testing approach:**
- Node's built-in `test` module (line 1 of `test/books.test.js`: `const { test, beforeEach } = require('node:test')`)
- Node's built-in `assert` module (line 2: `const assert = require('node:assert')`)
- Tests reset state via `store.seed()` in `beforeEach` (line 5)

**Example test pattern** (from `test/books.test.js`, lines 7-9):
```javascript
test('lists the seeded books', () => {
  assert.equal(store.listBooks().length, 4);
});
```

**No time mocking currently exists:**
- No global `Date` mock
- No `store.setNow()` or clock control
- Tests do not wait (they assert immediately)

**How tests will set the clock:** The acceptance criteria require this, but it must be implemented. Two approaches:
1. Add a `store.setNow(date)` function to override internal time
2. Mock `Date` globally in tests (e.g., using a library or manual override)

**Current practice:** Tests use `beforeEach` to reset state; a similar pattern could reset time.

**Sources:**
- Code inspection: `test/books.test.js` lines 1-21 (test framework and patterns)
- Code inspection: `src/store.js` lines 39, 47 (time sources that need control)
- Acceptance criteria: "The tests set the clock; they do not wait"

---

## 8. Response schema

**Current loan response structure** (returned by `lend()`, line 39-41 of `src/store.js`):
```javascript
const loan = { id: nextLoanId++, bookId, borrower, lentAt: new Date().toISOString(), returnedAt: null };
```

**Fields in current loans:**
- `id`: number (auto-incrementing)
- `bookId`: number (reference to a book)
- `borrower`: string (name of who borrowed it)
- `lentAt`: ISO timestamp string
- `returnedAt`: null (until returned) or ISO timestamp string

**New field requirement:**
- `dueAt`: ISO timestamp string (from issue #22)

**Enrichment requirement:**
- Each loan should include the book's `title` (acceptance criteria: "Each loan in the list has the book's `title` beside its `bookId`")

**Example response structure for `GET /loans/overdue`:**
```javascript
{
  id: 1,
  bookId: 2,
  borrower: "alice",
  lentAt: "2024-01-01T10:00:00.000Z",
  returnedAt: null,
  dueAt: "2024-01-15T10:00:00.000Z",
  title: "Designing Data-Intensive Applications"
}
```

**Current endpoint pattern:**
- `POST /books/:id/loans` returns the loan as-is (line 30 of `src/app.js`: `res.status(201).json(result.loan)`)
- No other endpoint performs response enrichment

**Decision:** Whether to include all fields or a subset must be determined by consistency with existing endpoints. Current pattern is to return all fields from the store object.

**Sources:**
- Code inspection: `src/store.js` line 39 (loan structure)
- Code inspection: `src/app.js` line 30 (response pattern)
- Acceptance criteria: "Each loan in the list has the book's `title` beside its `bookId`"

---

## Summary of findings not yet in codebase

The following must be implemented or clarified by issue #22 or design decisions:

1. **`dueAt` field:** Does not exist; depends on issue #22
2. **`listLoans()` function:** Does not exist; must be added to store
3. **Time injection/mocking:** No `setNow()` or clock control mechanism
4. **Loan filtering logic:** No filtering, sorting, or overdue determination logic
5. **Book title enrichment:** No endpoint currently enriches loan responses with book data
6. **`GET /loans/overdue` endpoint:** Does not exist

---

## Sources

- **Helix documents:** None available.
- **Knowledge graph:** Confirmed codebase structure (6 source files in `/src` and `/test`), Express dependency, Node 20+.
- **Files read:**
  - `src/app.js` (51 lines): Express setup, all 5 current endpoints
  - `src/store.js` (53 lines): In-memory maps, 6 exported functions, loan and book structures
  - `test/books.test.js` (22 lines): Node test module patterns, `beforeEach` setup
  - `test/health.test.js` (47 lines): HTTP testing pattern, `before`/`after` lifecycle
  - `package.json` (18 lines): Dependencies, scripts, Node 20+ requirement
  - `README.md` (23 lines): 5 documented endpoints, all without `dueAt` or overdue logic
  - `qrspi/questions.md` (30 lines): 8 questions and dependency on issue #22
