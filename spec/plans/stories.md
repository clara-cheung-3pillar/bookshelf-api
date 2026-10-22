EPIC TICKET: none (no Parent Epic recorded)

# User Stories — bookshelf-api: GET /books Search Feature

**Generated**: 2026-10-22T05:11:16Z
**AIRE Version**: 1.0
**Breakdown approach**: Feature-Based (SPIDR Rules + Paths axes)
**team_size**: 2 | **story_creation_mode**: all-at-once | **target_story_count**: 2
**Auto-split note**: Story 1.2 was originally "Year search and README documentation" — the title conjunction triggered the Step 1.5 hard sizing ceiling; split into Story 1.2 (year logic) and Story 1.3 (README docs). Final count: 3 stories.

---

## Story 1.1 — Search bookshelf by title and author

**As a** Team Member (Sam) or API Consumer (Alex),
**I want** `GET /books` to accept an optional `?q` query parameter that filters results to books whose title or author contains the search term (case-insensitive),
**So that** I can quickly find the book I am looking for without browsing the entire catalogue.

**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-05, REQ-NF-01, REQ-NF-02, REQ-NF-03

### Acceptance Criteria

**AC-1.1.1** (REQ-F-01, REQ-NF-01, REQ-NF-02): `GET /books` with no `?q` parameter returns all books and calls only `listBooks()` — no filtering logic runs on the unfiltered path; the response shape is unchanged.

**AC-1.1.2** (REQ-F-02): `GET /books?q=<term>` returns a JSON array containing every book whose `title` includes `<term>` as a case-insensitive substring (e.g. `?q=pragmatic` matches *The Pragmatic Programmer*).

**AC-1.1.3** (REQ-F-02): `GET /books?q=<TERM>` (upper-cased) returns the same set as `?q=<term>` (lower-cased) — matching is truly case-insensitive.

**AC-1.1.4** (REQ-F-03): `GET /books?q=<term>` returns every book whose `author` includes `<term>` as a case-insensitive substring (e.g. `?q=martin` returns books by Martin Kleppmann and Martin Fowler).

**AC-1.1.5** (REQ-F-05): `GET /books?q=<no-match>` returns `200 OK` with an empty JSON array `[]`; it MUST NOT return `404`.

**PBT requirements** (PBT extension — full):
- **Subset invariant**: `searchBooks(q)` always returns a subset of `listBooks()` (for any q)
- **Empty-string completeness**: `searchBooks('')` returns the same items as `listBooks()`
- **Case-insensitivity**: for any book b and any q that is a substring of b.title, `searchBooks(q.toUpperCase())` includes b

**Out of scope for this story**: Year matching (see Story 1.2). No new npm packages (REQ-NF-03).

---

## Story 1.2 — Match books by year for 4-digit search queries

**As a** Team Member (Sam) or API Consumer (Alex),
**I want** `GET /books?q=<4-digit-year>` to also return books published in that year,
**So that** I can find books by publication year using the same familiar search parameter.

**Covers**: REQ-F-04, REQ-F-06
**Requires**: 1.1

### Acceptance Criteria

**AC-1.2.1** (REQ-F-04): `GET /books?q=1999` returns all books whose `year` field equals `1999` (in addition to any title/author matches for the string "1999").

**AC-1.2.2** (REQ-F-04): `GET /books?q=99` (two digits) does NOT return books whose `year` is `1999` — only an exactly 4-digit string triggers year matching.

**AC-1.2.3** (REQ-F-06): All search tests (title, author, and year) pass when run with `node --test test/books.test.js`. Tests for year matching are present and cover AC-1.2.1 and AC-1.2.2.

**PBT requirements** (PBT extension — full enforcement):
- Year-match precision: for a 4-digit q that matches no title or author, `searchBooks(q)` returns exactly the books whose `year === Number(q)`
- No-match invariant: `searchBooks('zzzz-guaranteed-no-match-xyz')` returns `[]`

**Out of scope**: README documentation (Story 1.3).

---

## Story 1.3 — Document the ?q search parameter in the README

**As an** API Consumer (Alex),
**I want** the README to clearly describe the `?q` parameter including what it matches and how,
**So that** I can integrate correctly without reading the source code.

**Covers**: REQ-F-07
**Requires**: 1.1, 1.2

### Acceptance Criteria

**AC-1.3.1** (REQ-F-07): The README endpoint row for `GET /books` states that `?q` matches title and author as a case-insensitive substring.

**AC-1.3.2** (REQ-F-07): The README endpoint row for `GET /books` states that a 4-digit `?q` also matches by year.

---

## Requirements Coverage Matrix

| REQ-ID | Description (short) | Covered by | Status |
|---|---|---|---|
| REQ-F-01 | GET /books accepts optional ?q | 1.1 (AC-1.1.1) | Fully covered |
| REQ-F-02 | Title match (case-insensitive substring) | 1.1 (AC-1.1.2, AC-1.1.3) | Fully covered |
| REQ-F-03 | Author match (case-insensitive substring) | 1.1 (AC-1.1.4) | Fully covered |
| REQ-F-04 | Year match for 4-digit q only | 1.2 (AC-1.2.1, AC-1.2.2) | Fully covered |
| REQ-F-05 | No-match returns 200 [] | 1.1 (AC-1.1.5) | Fully covered |
| REQ-F-06 | Tests pass | 1.2 (AC-1.2.3) | Fully covered |
| REQ-F-07 | README documents ?q | 1.3 (AC-1.3.1, AC-1.3.2) | Fully covered |
| REQ-NF-01 | No perf regression on unfiltered path | 1.1 (AC-1.1.1) | Fully covered |
| REQ-NF-02 | Backward compatible | 1.1 (AC-1.1.1) | Fully covered |
| REQ-NF-03 | No new dependencies | 1.1 (out-of-scope note) | Fully covered |
