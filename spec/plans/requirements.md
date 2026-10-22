> _Existing-system context derived locally; Atlas was not consulted._

# Requirements Document — Book Review Feature

## Intent Analysis

- **User request**: Let borrowers review a book after returning it — a 1-5 rating and an optional comment; `GET /books/:id/reviews`; the book's average rating in `GET /books/:id`.
- **Request type**: New feature (adding review sub-resource to an existing REST API)
- **Scope estimate**: Single component — changes to `src/store.js`, `src/app.js`, and `test/books.test.js`
- **Complexity estimate**: Simple — clear implementation path; in-memory store pattern already established
- **Requirements depth**: Standard

---

## Functional Requirements

### REQ-F-01 — Submit a Review (POST /books/:id/reviews)

A borrower may submit a review for a book by sending a POST request to `/books/:id/reviews`.

**Request body**: `{ borrower: string (required), rating: integer 1–5 (required), comment: string (optional) }`

**Return-check enforcement**: The API MUST verify that `borrower` has at least one completed loan (a loan whose `returnedAt` is not null) for the book identified by `:id`. If no such loan exists, the API returns `403 Forbidden`.

**One review per borrower/book**: Each borrower may submit at most one review per book. A second POST with the same `borrower` for the same book returns `409 Conflict`.

**Error cases**:
- `:id` book does not exist → `404 Not Found`
- `borrower` is missing or empty → `400 Bad Request`
- `rating` is missing, not an integer, or outside 1–5 → `400 Bad Request`
- Borrower has no completed loan for the book → `403 Forbidden`
- Borrower already reviewed this book → `409 Conflict`

**Success**: `201 Created` with the created review object.

---

### REQ-F-02 — List Reviews for a Book (GET /books/:id/reviews)

A GET request to `/books/:id/reviews` returns all reviews for the specified book.

**Error cases**:
- `:id` book does not exist → `404 Not Found`

**Success**: `200 OK` with an array of review objects (may be empty `[]`).

---

### REQ-F-03 — Review Data Model

Each review object has the following shape:

```json
{
  "id": 1,
  "bookId": 2,
  "borrower": "sam",
  "rating": 5,
  "comment": "Excellent read!",
  "createdAt": "2026-10-22T04:59:00Z"
}
```

- `id`: auto-assigned integer
- `bookId`: integer — the reviewed book's ID
- `borrower`: string — the reviewer's name (as provided in the request)
- `rating`: integer 1–5 (inclusive)
- `comment`: string or `null` if omitted
- `createdAt`: ISO 8601 timestamp, set at creation

---

### REQ-F-04 — Average Rating in GET /books/:id

The `GET /books/:id` response MUST include an `averageRating` field.

- When the book has no reviews: `"averageRating": null`
- When the book has one or more reviews: the arithmetic mean of all ratings, rounded to 1 decimal place (e.g., `4.3`)

**Example response (book with reviews)**:
```json
{
  "id": 2,
  "title": "The Pragmatic Programmer",
  "author": "Andrew Hunt",
  "year": 1999,
  "available": true,
  "averageRating": 4.3
}
```

---

### REQ-F-05 — In-Memory Store for Reviews

Reviews are stored in the existing in-memory store (`src/store.js`), consistent with the pattern already used for books and loans. A `Map<id, review>` is added, with an auto-incrementing ID counter.

---

## Non-Functional Requirements

### REQ-NF-01 — Input Validation

All route inputs (`:id`, `borrower`, `rating`, `comment`) MUST be validated before any store access. Invalid or out-of-range values return a `400` with a descriptive `{ error: "..." }` message.

### REQ-NF-02 — Consistent Error Shape

All error responses follow the existing shape: `{ error: "..." }` — no additional fields.

### REQ-NF-03 — Test Coverage

New store functions and route handlers MUST be covered by unit tests using the existing Node.js `node:test` framework. At minimum: submit review (happy path, 400, 403, 409), list reviews, average rating calculation (with reviews, without reviews).

### REQ-NF-04 — No External Dependencies

The reviews feature MUST be implemented without adding any new npm dependencies. The existing `express` and the Node.js built-ins are sufficient.

### REQ-NF-05 — Backward Compatibility

Existing endpoints (`GET /books`, `POST /books`, `POST /books/:id/loans`, `POST /loans/:id/return`) MUST continue to work as before. The only change to `GET /books/:id` is the addition of the `averageRating` field.

---

## Extension Configuration

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (always) | Workflow start |
| Playwright Test Automation | Yes (always) | Workflow start |
| Resiliency Baseline | No | Requirements Analysis |
| Property-Based Testing | No | Requirements Analysis |

---

## Out of Scope

- Rating deletion
- Review editing / updating
- Authentication / authorization beyond return-check enforcement
- Persistence (database) — this remains an in-memory demo
- Pagination of reviews
- Sorting reviews
