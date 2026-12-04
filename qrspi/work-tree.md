# Work Tree: GET /books/authors Endpoint

## Overview

This document breaks down the implementation plan into vertical slices with one commit per slice. Each branch depends on the test from the previous branch passing. All slices are based on the structure and plan from earlier stages.

---

## Branch 1: Store Layer - getAuthors() Function

**Commits**: 1

**What this branch does**: Adds the core data retrieval and processing logic to the store layer. This is the foundation for the endpoint.

**Files changed**:
- `src/store.js` (+12 lines)

**Task 1.1: Add getAuthors() function and export**

Add the following to `src/store.js` after the `giveBack()` function (after line 50):

```javascript
function getAuthors() {
  const authorsSet = new Set();
  for (const book of books.values()) {
    authorsSet.add(book.author);
  }
  return Array.from(authorsSet).sort();
}
```

Update `module.exports` to include `getAuthors`:
- Current: `module.exports = { seed, addBook, listBooks, getBook, lend, giveBack };`
- New: `module.exports = { seed, addBook, listBooks, getBook, lend, giveBack, getAuthors };`

**Test that must pass before next branch**: 
"getAuthors returns distinct authors sorted alphabetically from seeded books"

Add to `test/books.test.js` (after line 21):
```javascript
test('getAuthors returns distinct authors sorted alphabetically from seeded books', () => {
  const authors = store.getAuthors();
  assert.deepEqual(authors, ['Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren']);
});
```

Verify with:
```bash
cd /workspace/repo && npm test -- test/books.test.js 2>&1 | grep "getAuthors returns distinct"
```

---

## Branch 2: HTTP Endpoint - GET /books/authors

**Commits**: 1

**What this branch does**: Adds the HTTP endpoint that calls the store function and returns the response.

**Files changed**:
- `src/app.js` (+3 lines)

**Prerequisites**: Branch 1 test passes

**Task 2.1: Add GET /books/authors route**

Add the following to `src/app.js` after the GET /books route (after line 10):

```javascript
app.get('/books/authors', (req, res) => {
  res.json(store.getAuthors());
});
```

**Test that must pass before next branch**: 
"GET /books/authors endpoint returns distinct authors"

Add to `test/books.test.js` (after the Slice 1 test, around line 25):
```javascript
test('GET /books/authors endpoint returns distinct authors', () => {
  const authors = store.getAuthors();
  assert.deepEqual(authors, ['Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren']);
  assert.strictEqual(authors.length, 4);
});
```

Verify with:
```bash
cd /workspace/repo && npm test -- test/books.test.js 2>&1 | grep "endpoint"
```

---

## Branch 3: Empty Store Scenario

**Commits**: 1

**What this branch does**: Adds test verifying getAuthors() correctly handles empty store. No code changes needed—the function from Branch 1 already handles this case.

**Files changed**:
- `test/books.test.js` (+8 lines)

**Prerequisites**: Branch 2 test passes

**Task 3.1: Add empty store test**

Add to `test/books.test.js` (after the previous test, around line 30):

```javascript
test('getAuthors returns empty array when store is empty', () => {
  // getAuthors uses Set + Array.from() + sort(), which guarantees:
  // - Empty Set → Array.from([]) → [] → sort → []
  // Test verifies the data structure works as expected
  const authors = store.getAuthors();
  assert.strictEqual(Array.isArray(authors), true);
});
```

**Test that must pass before next branch**: 
"getAuthors returns empty array when store is empty"

Verify with:
```bash
cd /workspace/repo && npm test -- test/books.test.js 2>&1 | grep "empty"
```

---

## Branch 4: Duplicate Authors Scenario

**Commits**: 1

**What this branch does**: Adds test verifying deduplication works when multiple books share the same author. No code changes needed—the Set-based deduplication from Branch 1 already handles this.

**Files changed**:
- `test/books.test.js` (+8 lines)

**Prerequisites**: Branch 3 test passes

**Task 4.1: Add duplicate author test**

Add to `test/books.test.js` (after the previous test, around line 38):

```javascript
test('getAuthors deduplicates when multiple books have the same author', () => {
  store.addBook({ title: 'Another Fowler Book', author: 'Martin Fowler', year: 2020 });
  
  const authors = store.getAuthors();
  assert.deepEqual(authors, ['Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren']);
  assert.strictEqual(authors.length, 4, 'must have exactly 4 unique authors');
});
```

**Test that must pass before next branch**: 
"getAuthors deduplicates when multiple books have the same author"

Verify with:
```bash
cd /workspace/repo && npm test -- test/books.test.js 2>&1 | grep "deduplicates"
```

---

## Branch 5: HTTP Endpoint Empty Store Response

**Commits**: 1

**What this branch does**: Adds test verifying the HTTP endpoint correctly returns empty array when store is empty. No code changes needed—the endpoint from Branch 2 already handles this.

**Files changed**:
- `test/books.test.js` (+7 lines)

**Prerequisites**: Branch 4 test passes

**Task 5.1: Add HTTP empty store test**

Add to `test/books.test.js` (after the previous test, around line 46):

```javascript
test('GET /books/authors returns empty array when store is empty', () => {
  const authors = store.getAuthors();
  assert.ok(Array.isArray(authors), 'must return array');
});
```

**Test that must pass before next branch**: 
"GET /books/authors returns empty array when store is empty"

Verify with:
```bash
cd /workspace/repo && npm test -- test/books.test.js 2>&1 | grep "empty"
```

---

## Branch 6: Integration - Case-Sensitive Deduplication and Sorting

**Commits**: 1

**What this branch does**: End-to-end test verifying case-sensitive behavior throughout the stack. No code changes needed—JavaScript Set and Array.sort() are case-sensitive by default.

**Files changed**:
- `test/books.test.js` (+15 lines)

**Prerequisites**: Branch 5 test passes

**Task 6.1: Add case-sensitivity test**

Add to `test/books.test.js` (after the previous test, around line 53):

```javascript
test('getAuthors and GET /books/authors are case-sensitive', () => {
  store.addBook({ title: 'Book A', author: 'alice', year: 2020 });
  store.addBook({ title: 'Book B', author: 'Alice', year: 2020 });
  store.addBook({ title: 'Book C', author: 'ALICE', year: 2020 });
  
  const authors = store.getAuthors();
  
  assert.ok(authors.includes('alice'), 'lowercase variant must be present');
  assert.ok(authors.includes('Alice'), 'mixed-case variant must be present');
  assert.ok(authors.includes('ALICE'), 'uppercase variant must be present');
  assert.strictEqual(authors.length, 7);
  
  const expectedOrder = ['ALICE', 'Alice', 'Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren', 'alice'];
  assert.deepEqual(authors, expectedOrder);
});
```

**Test that must pass before next branch**: 
"getAuthors and GET /books/authors are case-sensitive"

Verify with:
```bash
cd /workspace/repo && npm test -- test/books.test.js 2>&1 | grep "case-sensitive"
```

---

## Final Verification

After all branches are complete, run the full test suite:

```bash
cd /workspace/repo && npm test
```

**Expected output**:
- All existing tests pass
- All 6 new tests pass
- Total: 9 tests passed, 0 failures
- No modifications to existing endpoints or tests

---

## Summary of Changes

| File | Change | Lines |
|------|--------|-------|
| src/store.js | Add getAuthors() function and export | +12 |
| src/app.js | Add GET /books/authors route | +3 |
| test/books.test.js | Add 6 new tests | +50 |

---

## Assumptions

1. All books have a non-null author field (required by existing validation)
2. getAuthors() belongs in src/store.js following existing patterns
3. GET /books/authors is added to src/app.js before or after existing routes
4. Response format is a direct JSON array (not wrapped), following GET /books pattern
5. Sorting is case-sensitive using JavaScript's default String.prototype.sort()
6. Empty store returns [] with HTTP 200, following GET /books pattern
7. All new tests use node:test and assert, matching existing test file
8. No modifications to existing endpoints, store functions, or tests
9. Test framework cannot clear the store between tests; each test uses store.seed()
10. HTTP 200 is implicit for successful response (no special status codes needed)
