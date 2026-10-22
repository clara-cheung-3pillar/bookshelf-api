EPIC TICKET: none (no Parent Epic recorded)

> _Existing-system context derived locally; Atlas was not consulted._

# User Stories — Book Review Feature

---

## Story 1.1 — Read reviews and average rating

**As a** borrower or librarian,
**I want** to see all reviews for a book and its average rating,
**so that** I can make informed borrowing decisions and the team can assess the quality of titles in the collection.

**Covers**: REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05

**Personas**: Borrower (Sam), Librarian (Alex)

### Acceptance Criteria

**AC-1**: `GET /books/:id/reviews` returns `200 OK` with an empty array `[]` when the book exists but has no reviews.

**AC-2**: `GET /books/:id/reviews` returns `200 OK` with an array of review objects `{ id, bookId, borrower, rating, comment, createdAt }` for a book that has reviews.

**AC-3**: `GET /books/:id/reviews` returns `404 Not Found` `{ error: "Book not found" }` when `:id` refers to a non-existent book.

**AC-4**: `GET /books/:id` returns a book object that always includes an `averageRating` field — `null` when the book has no reviews.

**AC-5**: `GET /books/:id` returns `averageRating` as the arithmetic mean of all review ratings, rounded to 1 decimal place (e.g., `4.3`), when at least one review exists.

### Notes

- The in-memory review store (`reviews Map`, `nextReviewId` counter, `addReview`, `listReviews` store functions) is introduced in this story as the shared data layer; Story 1.2 builds on it.
- `GET /books` (list all books) does NOT need to include `averageRating` — only `GET /books/:id` (single book) does.
- The existing `GET /books/:id` response fields (`id`, `title`, `author`, `year`, `available`) MUST remain unchanged.

---

## Story 1.2 — Submit a review

**As a** borrower who has returned a book,
**I want** to submit a rating (1–5) and an optional comment for that book,
**so that** I can share my experience and help my teammates choose their next read.

**Covers**: REQ-F-01, REQ-F-03, REQ-NF-01, REQ-NF-02

**Requires**: Story 1.1 (review store and data model must exist)

**Personas**: Borrower (Sam)

### Acceptance Criteria

**AC-1**: `POST /books/:id/reviews` with a valid body `{ borrower, rating, comment? }` (where `borrower` is a non-empty string, `rating` is an integer 1–5, and the borrower has a completed loan for the book) returns `201 Created` with the created review object `{ id, bookId, borrower, rating, comment, createdAt }`.

**AC-2**: `POST /books/:id/reviews` returns `400 Bad Request` `{ error: "..." }` when `borrower` is missing or empty, or when `rating` is missing, not an integer, or outside the range 1–5.

**AC-3**: `POST /books/:id/reviews` returns `404 Not Found` `{ error: "Book not found" }` when `:id` refers to a non-existent book.

**AC-4**: `POST /books/:id/reviews` returns `403 Forbidden` `{ error: "Borrower has not returned this book" }` when the supplied `borrower` name has no completed loan (`returnedAt` is set) for the book.

**AC-5**: `POST /books/:id/reviews` returns `409 Conflict` `{ error: "Borrower has already reviewed this book" }` when the supplied `borrower` has already submitted a review for the book.

### Notes

- Validation order: presence/type checks (400) before book-existence check (404) before return-check (403) before duplicate check (409).
- `comment` is optional; store as the provided string or `null` if omitted.
- `borrower` is matched by exact string (case-sensitive), consistent with how `borrower` is recorded in loans.

---

## Requirements Coverage Matrix

| REQ-ID | Covering Story/Stories | Status |
|---|---|---|
| REQ-F-01 | 1.2 (all 5 ACs) | Fully covered |
| REQ-F-02 | 1.1 (AC-1, AC-2, AC-3) | Fully covered |
| REQ-F-03 | 1.1 (AC-2), 1.2 (AC-1) — review shape fully expressed | Fully covered |
| REQ-F-04 | 1.1 (AC-4, AC-5) | Fully covered |
| REQ-F-05 | 1.1 (Notes — store introduced here) | Fully covered |
| REQ-NF-01 | 1.2 (AC-2 — all inputs validated) | Fully covered |
| REQ-NF-02 | 1.2 (AC-2, AC-3, AC-4, AC-5 — all errors use `{ error: "..." }`) | Fully covered |
| REQ-NF-03 | Both stories (each story's implementation task includes unit tests) | Fully covered |
| REQ-NF-04 | Both stories (no new dependencies — implementation constraint) | Fully covered |
| REQ-NF-05 | 1.1 (Notes — backward compatibility stated) | Fully covered |

**Coverage result**: 10/10 REQ-IDs fully covered. No gaps.
**Granularity check**: 2 stories, both ≤5 ACs, no title conjunctions, each touches one scenario class. 0 ceiling violations.
