> _Existing-system context derived locally; Atlas was not consulted._

# Architecture — bookshelf-api

> **Version**: 1.0.0 · **Generated**: 2026-10-22T05:18:05Z · **AIRE**: v1
> **Derived from**: spec/plans/requirements.md · spec/plans/atlas-deep-dive.md · spec/plans/code-structure.md · spec/plans/api-documentation.md
> **Existing-system baseline**: local reverse engineering (Atlas not consulted)
> **Design stages skipped**: Application Design, Functional Design, NFR Requirements, NFR Design, Infrastructure Design — all skipped (changes within existing boundaries; architecture.md assembled from RE artifacts and requirements)

## 1. System Context

The bookshelf-api is a single-process Node.js/Express REST API. HTTP clients (team members and librarians) call it directly. There are no external services, no databases, and no auth provider.

```mermaid
C4Context
  title System Context - bookshelf-api (book review feature)
  Person(borrower, "Borrower", "Team member who borrows and reviews books")
  Person(librarian, "Librarian", "Team admin who manages the catalogue")
  System(api, "bookshelf-api", "REST API for shared bookshelf: books, loans, reviews")

  Rel(borrower, api, "GET /books, POST /loans, POST /return, POST /reviews, GET /reviews")
  Rel(librarian, api, "POST /books, GET /books/:id (with averageRating)")
```

## 2. Component Inventory

| Component | Responsibility | Status | Source |
|---|---|---|---|
| `src/server.js` | Bootstrap — seeds store, starts HTTP listener | existing (unchanged) | atlas-deep-dive.md |
| `src/app.js` | Route layer — HTTP routing, validation, responses | existing (modified) | atlas-deep-dive.md |
| `src/store.js` | Data layer — in-memory books, loans, reviews; business logic | existing (modified) | atlas-deep-dive.md |
| `test/books.test.js` | Unit tests for store and route behaviour | existing (extended) | atlas-deep-dive.md |

```mermaid
flowchart TB
  subgraph Routes["Route Layer (src/app.js — modified)"]
    R1["GET /books/:id — modified: adds averageRating"]
    R2["GET /books/:id/reviews — new"]
    R3["POST /books/:id/reviews — new"]
    R4["Existing routes (unchanged)"]
  end
  subgraph Store["Data Layer (src/store.js — modified)"]
    S1["books Map (existing)"]
    S2["loans Map (existing)"]
    S3["reviews Map — new"]
    SF1["addReview() — new"]
    SF2["listReviews() — new"]
    SF3["getAverageRating() — new"]
  end

  R2 -->|"listReviews(bookId)"| SF2
  R3 -->|"addReview(...)"| SF1
  R1 -->|"getAverageRating(bookId)"| SF3
  SF1 --> S3
  SF2 --> S3
  SF3 --> S3
```

## 3. Layering and Boundaries

- **Route layer** (`src/app.js`): HTTP concerns only — parse request, validate inputs, call store function, format response. No direct access to the `reviews` Map.
- **Data layer** (`src/store.js`): owns all state. All review logic (dedup check, return-check, average calculation) lives here, called by routes through exported functions.
- **Forbidden**: routes may not access `books`, `loans`, or `reviews` Maps directly — only via exported store functions.

## 4. Data Architecture

New `reviews` Map introduced; `Book` response shape modified to include `averageRating`.

```mermaid
erDiagram
  BOOK {
    int id PK
    string title
    string author
    int year
    bool available
    float averageRating "new - computed, not stored"
  }
  LOAN {
    int id PK
    int bookId FK
    string borrower
    string lentAt
    string returnedAt
  }
  REVIEW {
    int id PK "new"
    int bookId FK "new"
    string borrower "new"
    int rating "new - integer 1..5"
    string comment "new - nullable"
    string createdAt "new"
  }
  BOOK ||--o{ LOAN : "borrowed via"
  BOOK ||--o{ REVIEW : "reviewed via"
  LOAN }o--|| BOOK : "for"
  REVIEW }o--|| BOOK : "for"
```

**Migration**: none — in-memory store; no schema migration required.

**averageRating** is computed at read time (`getAverageRating(bookId)`) — it is not stored as a field on the Book record.

## 5. API and Integration Contracts

### New endpoints

**POST /books/:id/reviews**
- Request: `Content-Type: application/json` · `{ borrower: string, rating: integer 1-5, comment?: string }`
- Success: `201 Created` · `{ id, bookId, borrower, rating, comment, createdAt }`
- Errors: `400` (missing/invalid input) · `403` (no completed loan) · `404` (book not found) · `409` (already reviewed)
- Auth: none (open API)

**GET /books/:id/reviews**
- Request: no body
- Success: `200 OK` · array of review objects (may be empty)
- Errors: `404` (book not found)

### Modified endpoint

**GET /books/:id** — adds `averageRating` field to the response body. Value is `null` when no reviews exist, or a float rounded to 1 decimal place.

### Error model

All errors follow `{ error: "human-readable message" }`. No stack traces, no additional fields.

## 6. Cross-Cutting Decisions

- **Authentication / Authorization**: none — open API. Borrower identity is supplied by the caller in the request body (honor system), validated only for format (non-empty string).
- **Return-check enforcement**: the store function `addReview()` checks that the supplied `borrower` name has at least one loan for the book with `returnedAt` set. This is a string-equality check against the `borrower` field on historical loans.
- **Error handling**: all route errors follow the existing pattern — guard clause with early `return res.status(NNN).json({ error: "..." })`. No error middleware, no thrown exceptions in routes.
- **Input validation order**: (1) body presence, borrower/rating types; (2) book existence; (3) return-check (403); (4) duplicate check (409). Validation stops at the first failure.
- **Logging / observability**: none — demo API with no logging infrastructure.
- **Secrets / credentials**: none — no auth tokens, no database passwords.
- **Concurrency / idempotency**: not applicable — single-process, synchronous, in-memory store.

## 7. Non-Functional Targets

| Concern | Target | Source | How verified |
|---|---|---|---|
| Input validation | All inputs validated before store access; invalid inputs return 400 | requirements.md REQ-NF-01 | Unit test coverage of error paths |
| Error response shape | All errors return `{ error: "..." }` — no other shape | requirements.md REQ-NF-02 | Code review of error returns |
| Test coverage | All AC scenarios covered by unit tests; existing 3 tests still pass | requirements.md REQ-NF-03 | `node --test test/books.test.js` passes |
| No new dependencies | No new npm packages added | requirements.md REQ-NF-04 | `package.json` diff — no new entries |
| Backward compatibility | Existing endpoints unchanged except averageRating addition to GET /books/:id | requirements.md REQ-NF-05 | Existing tests still pass |

## 8. Infrastructure and Deployment

Unchanged — single Node.js process; `node src/server.js`; no containers, no cloud infrastructure, no CI/CD.

## 9. Delta from the Existing System

| Area | Before | After | Reason |
|---|---|---|---|
| `src/store.js` | books Map + loans Map, 6 exports | + reviews Map + nextReviewId + addReview + listReviews + getAverageRating | Book review feature |
| `src/app.js` | 5 routes | + 2 new routes (GET+POST /books/:id/reviews); GET /books/:id adds averageRating | Book review feature |
| `test/books.test.js` | 3 unit tests (store layer) | + review tests: addReview, listReviews, return-check, duplicate, average | REQ-NF-03 |
| Review data model | absent | { id, bookId, borrower, rating, comment, createdAt } | REQ-F-03 |

## 10. Verifiable Constraints

### ARCH-01 — Store encapsulation
- **Constraint**: Routes access the reviews Map only through exported store functions; no route handler directly reads or writes the `reviews` Map variable.
- **Verifiable as**: In the diff for `src/app.js`, no reference to `reviews` (the Map variable) appears. All review-related store calls go through `store.addReview()`, `store.listReviews()`, or `store.getAverageRating()`. Score 0 if any direct Map access appears in `src/app.js`.
- **Weight**: 0.30
- **Source**: spec/plans/architecture.md Section 3 (Layering and Boundaries)

### ARCH-02 — Input validation before store access
- **Constraint**: In the POST /books/:id/reviews route, input validation (borrower and rating checks) runs before any store function is called.
- **Verifiable as**: In the route handler for POST /books/:id/reviews, a guard clause returning 400 for invalid input appears before the first `store.*` call. Score 0 if a store function is called before the validation guard.
- **Weight**: 0.25
- **Source**: requirements.md REQ-NF-01; spec/plans/architecture.md Section 6 (Validation order)

### ARCH-03 — Consistent error shape
- **Constraint**: Every error response in the review routes uses `{ error: "..." }` and no other JSON shape.
- **Verifiable as**: All `res.status(...).json(...)` calls in the review route handlers pass an object with exactly the key `error`. Score 0 for any error response with a different shape (e.g., `{ message: "..." }`, or a non-object body).
- **Weight**: 0.20
- **Source**: requirements.md REQ-NF-02; spec/plans/architecture.md Section 5 (Error model)

### ARCH-04 — Business logic in store layer
- **Constraint**: The return-check (does the borrower have a completed loan?), the duplicate-review check, and the average-rating computation live in `src/store.js`, not in `src/app.js`.
- **Verifiable as**: The diff for `src/app.js` contains no inline logic for checking loans, detecting duplicates, or computing averages — those are delegated to store functions. Score 0 if any such logic appears in `src/app.js` directly.
- **Weight**: 0.25
- **Source**: spec/plans/architecture.md Section 3 (Layering and Boundaries); requirements.md REQ-F-01

## 11. Explicitly Out of Scope

- Database persistence (reviews lost on restart — intentional for this demo)
- Authentication and authorization of callers
- Review editing, deletion, or moderation
- Pagination or sorting of reviews
- Average rating on the `GET /books` (list all books) response
- Any infrastructure or deployment changes
