# Research: GET /books/authors Endpoint

**Sources**: No Helix documents available. Code graph confirmed Express.js structure with 2 core source files (src/app.js, src/store.js) and 2 test files. All answers traced directly from repository files.

---

## 1. Data Model - Author Field

**Question**: Does the books data model always have an `author` field present, or can it be null/undefined?

**Answer**: The `author` field is **always required and present** in the books data model.

**Evidence**:
- **Store design** (src/store.js:20-23): Every book added is constructed with all required fields: `{ id: nextBookId++, title, author, year, available: true }`. The author parameter flows directly into the object without null checks.
- **POST /books validation** (src/app.js:18-22): "The endpoint validates that both title and author are required before calling addBook: `if (!title || !author) return res.status(400).json({ error: 'title and author are required' });` Line 20 explicitly requires author."
- **Seeded data** (src/store.js:12-17): All 4 seeded books include an author string: 'Martin Kleppmann', 'Andrew Hunt', 'Martin Fowler', 'Nicole Forsgren'.

**Conclusion**: The data model guarantees every book object contains a non-null, non-undefined author field (string).

---

## 2. Duplicate Handling

**Question**: Should the endpoint deduplicate author names (e.g., if two books are by "Martin Fowler", return "Martin Fowler" only once), or return all author names with duplicates preserved?

**Answer**: The endpoint **must deduplicate author names** because the goal explicitly requires "returns the **distinct** author names of all books".

**Evidence**:
- **Goal statement**: "Add a GET /books/authors endpoint that returns the **distinct** author names of all books, sorted alphabetically, as a JSON array of strings."
- **Seeded data** (src/store.js:12-17): The seed function includes 4 books with 4 different authors currently, but there is no duplicate author present in the initial seed. However, the deduplication requirement comes from the word "distinct" in the goal.

**Conclusion**: Implementation must use a Set or similar deduplication strategy to ensure each author name appears only once in the response.

---

## 3. Empty Set Handling

**Question**: If no books exist in the store, should the endpoint return an empty JSON array `[]` or a different response?

**Answer**: The endpoint **should return an empty JSON array `[]`**.

**Evidence**:
- **Existing endpoint patterns** (src/app.js:8-10): The GET /books endpoint returns `res.json(store.listBooks())` which returns an empty array when the store is empty: "listBooks returns `[...books.values()]` (src/store.js:26-28), which produces `[]` when the Map is empty."
- **Health endpoint** (src/app.js:39-45): Uses `store.listBooks().length` to report bookCount, implying listBooks reliably returns an array.
- **Test patterns** (test/books.test.js:1-9): Tests verify store state directly without null/undefined checks for empty responses.

**Conclusion**: Following the existing pattern of GET /books, the authors endpoint should return an empty JSON array when no books are in the store.

---

## 4. Case Sensitivity

**Question**: Should alphabetical sorting and deduplication be case-sensitive or case-insensitive? (e.g., "martin fowler" vs "Martin Fowler")

**Answer**: Sorting and deduplication **must be case-sensitive** (preserving the exact case as stored).

**Evidence**:
- **Existing sorting patterns**: No explicit sorting is performed on existing endpoints. The GET /books endpoint returns books in insertion order from the Map (src/app.js:8-10).
- **Deduplication requirement**: JavaScript Set equality is case-sensitive by default: `new Set(['Martin', 'martin']).size === 2`.
- **Seeded data case consistency** (src/store.js:12-17): All author names in the seed use consistent capitalization (proper names): 'Martin Kleppmann', 'Andrew Hunt', 'Martin Fowler', 'Nicole Forsgren'.
- **Data validation** (src/app.js:20): POST validation accepts any non-empty author string without case normalization.

**Conclusion**: Use case-sensitive deduplication (JavaScript Set) and sort strings using default `.sort()` which is case-sensitive (uppercase letters sort before lowercase). Authors are stored as provided; no case transformation is applied.

---

## 5. HTTP Response Format

**Question**: Should the response be a simple JSON array of strings like `["Author A", "Author B"]`, or should it be wrapped in an object like `{ "authors": ["Author A", "Author B"] }`?

**Answer**: The response **should be a simple JSON array of strings**, not wrapped in an object.

**Evidence**:
- **Existing endpoint pattern** (src/app.js:8-10): The GET /books endpoint returns `res.json(store.listBooks())` which directly returns an array: `[{ id, title, author, year, available }, ...]`. No wrapping object.
- **Consistency principle**: All existing GET endpoints return direct data structures, not wrapped objects. The /health endpoint (src/app.js:39-45) is the only endpoint that returns a wrapped object because it contains heterogeneous fields (status, uptimeSeconds, bookCount). The authors endpoint is homogeneous (all strings), so direct array format matches the pattern.

**Conclusion**: Response should be a JSON array: `["Author A", "Author B"]`.

---

## 6. Store API - New Function

**Question**: Does the new functionality require a new store.js function (e.g., `getAuthors()`), or should the endpoint implementation fetch and process data directly from existing store functions?

**Answer**: A **new store function is required** (`getAuthors()`) for clean separation of concerns.

**Evidence**:
- **Existing store API** (src/store.js:51-52): The module exports: `{ seed, addBook, listBooks, getBook, lend, giveBack }`. Each exported function encapsulates a business operation.
- **Endpoint pattern** (src/app.js:8-23): Every endpoint delegates data operations to the store layer. For example, GET /books calls `store.listBooks()` and GET /books/:id calls `store.getBook()`. The store layer is responsible for all data access and transformation.
- **Principle of layering**: The store module abstracts the in-memory data structure (Map). Endpoints should not directly access books; they should call store functions.

**Conclusion**: A new function `getAuthors()` should be added to src/store.js and exported. The endpoint will call this function and return its result.

---

## 7. Test Framework Pattern

**Question**: The existing test file (test/books.test.js) uses Node.js built-in test framework (node:test). Should the new test follow the same pattern, or use a different testing approach?

**Answer**: The new test **must follow the same Node.js built-in test framework** (node:test) pattern.

**Evidence**:
- **Existing test infrastructure** (test/books.test.js:1-3): Uses `const { test, beforeEach } = require('node:test'); const assert = require('node:assert');`.
- **Second test file** (test/health.test.js:1-5): Also uses the same framework: `const { test, before, after } = require('node:test'); const assert = require('node:assert');`.
- **Consistency**: The project has committed to the Node.js built-in framework. No other test framework (Jest, Mocha, etc.) is in use or referenced in package.json.

**Conclusion**: New tests should use `node:test` with `assert`, following the patterns in both test/books.test.js and test/health.test.js.

---

## 8. Test Scope

**Question**: Should the new test only verify the endpoint returns distinct sorted authors, or should it also test edge cases like empty store, single book, duplicate authors, and case sensitivity?

**Answer**: The test **should cover edge cases**: empty store, single book, duplicate authors, and potentially case sensitivity.

**Evidence**:
- **Existing test philosophy** (test/books.test.js:7-21): Tests verify happy path (lists seeded books, lends available book) and error cases (attempting to re-lend an unavailable book).
- **Health endpoint tests** (test/health.test.js:30-46): Three separate tests verify the endpoint's behavior in different scenarios (status ok, uptimeSeconds is numeric and non-negative, bookCount matches store).
- **No test file restriction**: The goal states "Add a test for it. Do not change existing endpoints or tests." This requires adding tests without modifying existing ones, implying comprehensive test coverage for the new endpoint.
- **Deduplication requirement**: To verify "distinct" author names, the test must include a scenario where duplicate authors are present (not in the seed).

**Conclusion**: The test should include:
1. **Happy path**: Endpoint returns distinct authors sorted alphabetically
2. **Empty store**: Endpoint returns `[]` when no books exist
3. **Duplicate authors**: Create multiple books by the same author and verify the author appears only once
4. **Case sensitivity**: Verify that "Martin" and "martin" (if added) are treated as different authors

---

## What Could Not Be Found

No blockers. All questions were answerable from the existing code:
- The data model, validation rules, and existing endpoint patterns are clear.
- The store layer design is fully visible.
- Test patterns are established in both test files.
- No configuration files or documentation were needed to answer these questions.

## Assumptions Made

1. "Distinct" in the goal requirement means deduplication is required (not an option).
2. Case-sensitive sorting and deduplication follow JavaScript's default behavior (Set and Array.sort()).
3. The new function should be a simple export from store.js (not a class method).
4. HTTP 200 status is implicit for GET /books/authors (consistent with GET /books).
5. No pagination or limiting of results is required (goal does not mention it).
