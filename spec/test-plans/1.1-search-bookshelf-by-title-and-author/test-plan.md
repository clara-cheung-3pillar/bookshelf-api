# Test Plan — Story 1.1: Search bookshelf by title and author

**Mode**: workflow (invoked by the STOP CHECKPOINT specs and test-plans stage) — no Verification Engineer approval, no Verification Engineer branch, no Verification Engineer PR
**Generated**: 2026-10-22T05:35:31Z
**AIRE Version**: 1.0
**Story**: 1.1 — Search bookshelf by title and author
**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-05, REQ-NF-01, REQ-NF-02, REQ-NF-03

---

## System Under Test — Preconditions

- The bookshelf API is running (either via `npm start` or an in-process test helper)
- The store is seeded with the standard 4 books (ids 1–4): Designing Data-Intensive Applications (Martin Kleppmann, 2017), The Pragmatic Programmer (Andrew Hunt, 1999), Refactoring (Martin Fowler, 1999), Accelerate (Nicole Forsgren, 2018)
- No books have been lent (all available = true) unless the test case specifies otherwise
- The test runner has HTTP access to `GET /books`

---

## Test Cases

### TC-1.1-01 — Unfiltered request returns all books (AC-1.1.1, REQ-F-01, REQ-NF-01, REQ-NF-02)

**Type**: Integration (HTTP)
**Priority**: Critical

**Steps**:
1. Send `GET /books` with no query parameters
2. Verify response status is `200 OK`
3. Verify response body is a JSON array of exactly 4 objects
4. Verify each object has the fields: `id`, `title`, `author`, `year`, `available`
5. Verify the 4 titles match the seeded data exactly

**Expected result**: All 4 books returned; response shape unchanged from pre-feature baseline.

---

### TC-1.1-02 — Title search (lowercase, partial match) (AC-1.1.2, REQ-F-02)

**Type**: Integration (HTTP)
**Priority**: Critical

**Steps**:
1. Send `GET /books?q=pragmatic`
2. Verify response status is `200 OK`
3. Verify response body is a JSON array of exactly 1 object
4. Verify the returned book's title is "The Pragmatic Programmer"

**Expected result**: Only "The Pragmatic Programmer" returned.

---

### TC-1.1-03 — Title search (uppercase, same term) proves case-insensitivity (AC-1.1.3, REQ-F-02)

**Type**: Integration (HTTP)
**Priority**: High

**Steps**:
1. Send `GET /books?q=PRAGMATIC`
2. Verify response status is `200 OK`
3. Verify response body is the same as TC-1.1-02 (1 book, "The Pragmatic Programmer")

**Expected result**: Same result as TC-1.1-02 regardless of case.

---

### TC-1.1-04 — Author search returns all books by matching authors (AC-1.1.4, REQ-F-03)

**Type**: Integration (HTTP)
**Priority**: Critical

**Steps**:
1. Send `GET /books?q=martin`
2. Verify response status is `200 OK`
3. Verify response body is a JSON array of exactly 2 objects
4. Verify the array includes "Designing Data-Intensive Applications" (Martin Kleppmann)
5. Verify the array includes "Refactoring" (Martin Fowler)

**Expected result**: Two books whose authors contain "martin" (case-insensitive).

---

### TC-1.1-05 — Author search is case-insensitive (AC-1.1.4, REQ-F-03)

**Type**: Integration (HTTP)
**Priority**: High

**Steps**:
1. Send `GET /books?q=MARTIN`
2. Verify response status is `200 OK`
3. Verify response body contains exactly 2 books (same as TC-1.1-04)

**Expected result**: Same result as TC-1.1-04.

---

### TC-1.1-06 — No-match query returns 200 with empty array, not 404 (AC-1.1.5, REQ-F-05)

**Type**: Integration (HTTP)
**Priority**: Critical

**Steps**:
1. Send `GET /books?q=zzz-guaranteed-no-match-xyz`
2. Verify response status is `200 OK` (NOT 404)
3. Verify response body is an empty JSON array `[]`

**Expected result**: 200 OK with `[]`.

---

### TC-1.1-07 — Empty string query returns all books (AC-1.1.1, REQ-F-01)

**Type**: Integration (HTTP)
**Priority**: Medium

**Steps**:
1. Send `GET /books?q=`
2. Verify response status is `200 OK`
3. Verify response body contains all 4 seeded books (empty string matches every non-empty title/author)

**Expected result**: All 4 books returned.

---

## AC Coverage Matrix

| AC | Test Case(s) | Covered |
|---|---|---|
| AC-1.1.1 (REQ-F-01, REQ-NF-01, REQ-NF-02) | TC-1.1-01, TC-1.1-07 | Yes |
| AC-1.1.2 (REQ-F-02) | TC-1.1-02, TC-1.1-06 | Yes |
| AC-1.1.3 (REQ-F-02) | TC-1.1-03 | Yes |
| AC-1.1.4 (REQ-F-03) | TC-1.1-04, TC-1.1-05 | Yes |
| AC-1.1.5 (REQ-F-05) | TC-1.1-06 | Yes |
