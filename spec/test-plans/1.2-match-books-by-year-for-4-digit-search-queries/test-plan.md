# Test Plan — Story 1.2: Match books by year for 4-digit search queries

**Mode**: workflow (invoked by the STOP CHECKPOINT specs and test-plans stage) — no Verification Engineer approval, no Verification Engineer branch, no Verification Engineer PR
**Generated**: 2026-10-22T05:35:31Z
**AIRE Version**: 1.0
**Story**: 1.2 — Match books by year for 4-digit search queries
**Covers**: REQ-F-04, REQ-F-06
**Requires**: Story 1.1 (year matching extends searchBooks() from 1.1)

---

## System Under Test — Preconditions

- Story 1.1 has been merged; `searchBooks()` exists in `src/store.js` and is exported
- The bookshelf API is running with the standard 4 seeded books
- The store contains: Pragmatic Programmer (year 1999), Refactoring (year 1999), DDIA (year 2017), Accelerate (year 2018)
- The test file `test/books.test.js` contains tests for year matching

---

## Test Cases

### TC-1.2-01 — Year query returns all books published that year (AC-1.2.1, REQ-F-04)

**Type**: Integration (HTTP)
**Priority**: Critical

**Steps**:
1. Send `GET /books?q=1999`
2. Verify response status is `200 OK`
3. Verify response body contains exactly 2 books
4. Verify "The Pragmatic Programmer" (year 1999) is included
5. Verify "Refactoring" (year 1999) is included
6. Verify "Designing Data-Intensive Applications" (year 2017) is NOT included
7. Verify "Accelerate" (year 2018) is NOT included

**Expected result**: Exactly the two books published in 1999.

---

### TC-1.2-02 — Year query with no matching books returns empty array (AC-1.2.1, REQ-F-04)

**Type**: Integration (HTTP)
**Priority**: High

**Steps**:
1. Send `GET /books?q=2000`
2. Verify response status is `200 OK`
3. Verify response body is `[]`

**Expected result**: Empty array; no error.

---

### TC-1.2-03 — 2-digit numeric string does NOT match by year (AC-1.2.2, REQ-F-04)

**Type**: Integration (HTTP)
**Priority**: Critical

**Steps**:
1. Send `GET /books?q=99`
2. Verify response status is `200 OK`
3. Verify response body is `[]` (books with year 1999 are NOT returned)

**Expected result**: Empty array; year matching is not triggered by a 2-digit string.

---

### TC-1.2-04 — 3-digit numeric string does NOT match by year (AC-1.2.2, REQ-F-04)

**Type**: Integration (HTTP)
**Priority**: High

**Steps**:
1. Send `GET /books?q=199`
2. Verify response status is `200 OK`
3. Verify response body is `[]`

**Expected result**: Empty array.

---

### TC-1.2-05 — 5-digit numeric string does NOT match by year (AC-1.2.2, REQ-F-04)

**Type**: Integration (HTTP)
**Priority**: High

**Steps**:
1. Send `GET /books?q=19990`
2. Verify response status is `200 OK`
3. Verify response body is `[]`

**Expected result**: Empty array.

---

### TC-1.2-06 — All search tests pass including year matching tests (AC-1.2.3, REQ-F-06)

**Type**: Build verification (test suite)
**Priority**: Critical

**Steps**:
1. From the repository root, run: `node --test test/books.test.js`
2. Verify exit code is 0
3. Verify the output includes `# pass 10` (or more) and `# fail 0`
4. Verify there is at least one test description containing "year" or "1999"

**Expected result**: All tests pass; year-specific tests are present.

---

## AC Coverage Matrix

| AC | Test Case(s) | Covered |
|---|---|---|
| AC-1.2.1 (REQ-F-04) | TC-1.2-01, TC-1.2-02 | Yes |
| AC-1.2.2 (REQ-F-04) | TC-1.2-03, TC-1.2-04, TC-1.2-05 | Yes |
| AC-1.2.3 (REQ-F-06) | TC-1.2-06 | Yes |
