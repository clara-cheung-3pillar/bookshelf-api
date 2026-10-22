# Test Plan — Story 1.3: Document the ?q search parameter in the README

**Mode**: workflow (invoked by the STOP CHECKPOINT specs and test-plans stage) — no Verification Engineer approval, no Verification Engineer branch, no Verification Engineer PR
**Generated**: 2026-10-22T05:35:31Z
**AIRE Version**: 1.0
**Story**: 1.3 — Document the ?q search parameter in the README
**Covers**: REQ-F-07
**Requires**: Stories 1.1 and 1.2 (README must document the complete behaviour)

---

## System Under Test — Preconditions

- Stories 1.1 and 1.2 have been merged (search behaviour is finalised)
- `README.md` has been updated as part of this story's implementation

---

## Test Cases

### TC-1.3-01 — README GET /books row mentions ?q parameter (AC-1.3.1, REQ-F-07)

**Type**: Documentation review (manual)
**Priority**: Critical

**Steps**:
1. Open `README.md` at the repository root
2. Locate the Endpoints table
3. Find the row for `GET /books`
4. Verify the description includes the text `?q` or `q` as an optional query parameter

**Expected result**: The `GET /books` row mentions the `?q` (or `q`) search parameter.

---

### TC-1.3-02 — README states title matching (AC-1.3.1, REQ-F-07)

**Type**: Documentation review (manual)
**Priority**: Critical

**Steps**:
1. Open `README.md` and locate the `GET /books` row
2. Verify the description mentions "title" as a searchable field

**Expected result**: The word "title" appears in the `GET /books` description in relation to search.

---

### TC-1.3-03 — README states author matching (AC-1.3.1, REQ-F-07)

**Type**: Documentation review (manual)
**Priority**: Critical

**Steps**:
1. Open `README.md` and locate the `GET /books` row
2. Verify the description mentions "author" as a searchable field

**Expected result**: The word "author" appears in the `GET /books` description in relation to search.

---

### TC-1.3-04 — README explicitly states case-insensitive matching (AC-1.3.1, REQ-F-07)

**Type**: Documentation review (manual)
**Priority**: High

**Steps**:
1. Open `README.md` and locate the `GET /books` row
2. Verify the description contains the words "case-insensitive" or equivalent phrasing

**Expected result**: The `GET /books` description states that matching is case-insensitive.

---

### TC-1.3-05 — README states year matching for 4-digit query (AC-1.3.2, REQ-F-07)

**Type**: Documentation review (manual)
**Priority**: High

**Steps**:
1. Open `README.md` and locate the `GET /books` row
2. Verify the description mentions year matching
3. Verify the description clarifies that year matching applies when the query is a 4-digit number (or equivalent phrasing such as "4-digit")

**Expected result**: The description mentions that a 4-digit `?q` also matches by publication year.

---

## AC Coverage Matrix

| AC | Test Case(s) | Covered |
|---|---|---|
| AC-1.3.1 (REQ-F-07) | TC-1.3-01, TC-1.3-02, TC-1.3-03, TC-1.3-04 | Yes |
| AC-1.3.2 (REQ-F-07) | TC-1.3-05 | Yes |
