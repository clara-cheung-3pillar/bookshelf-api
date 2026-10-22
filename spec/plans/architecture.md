> **Version**: 1.0.0 · **Generated**: 2026-10-22T05:30:45Z · **AIRE**: v1.0
> **Derived from**: spec/plans/atlas-deep-dive.md (local RE), spec/plans/requirements.md, spec/plans/stories.md, spec/plans/business-overview.md
> **Existing-system baseline**: local-generation (Atlas was not consulted — user approved option B at the connect gate)
> **Note**: All four system-level design stages (Functional Design, NFR Requirements, NFR Design, Infrastructure Design) were skipped — this is an additive, single-component enhancement with no new data models, no NFR surface, and no infrastructure changes. Sections that would be populated by those stages note the skip explicitly.

# Architecture — bookshelf-api: GET /books Search Feature

## 1. System Context

What the system does: bookshelf-api is a shared team bookshelf REST API. HTTP clients list, add, borrow, and return books. This cycle adds optional case-insensitive search by title, author, and year to the existing `GET /books` endpoint.

```mermaid
C4Context
  title System Context -- bookshelf-api (search feature cycle)
  Person(user, "Team Member / API Consumer", "Queries the bookshelf via REST")
  System(api, "bookshelf-api", "Node.js/Express REST API (existing, modified)")
  System_Ext(mem, "In-memory store", "Map-based book and loan state (existing, modified)")
  Rel(user, api, "HTTP GET/POST")
  Rel(api, mem, "reads/writes via store.js")
```

All elements are **existing**; the cycle modifies the search path only.

## 2. Component Inventory

| Component | Responsibility | Status | Source |
|---|---|---|---|
| `src/server.js` | Process entry point; seeds store; HTTP listener | existing | spec/plans/atlas-deep-dive.md |
| `src/app.js` | Express router; HTTP-layer validation; route delegation | existing — modified | spec/plans/requirements.md REQ-F-01 |
| `src/store.js` | In-memory data store; CRUD + lending lifecycle | existing — modified | spec/plans/requirements.md REQ-F-01 through REQ-F-05 |
| `test/books.test.js` | Node built-in test runner; store-layer unit tests | existing — modified | spec/plans/requirements.md REQ-F-06 |
| `README.md` | API documentation | existing — modified | spec/plans/requirements.md REQ-F-07 |

```mermaid
flowchart TB
  subgraph HTTP["HTTP Layer"]
    Router["src/app.js (existing -- modified)\nGET /books: if ?q -> searchBooks(q)\n             else  -> listBooks()"]
  end
  subgraph Data["Data Layer"]
    Store["src/store.js (existing -- modified)\nlistBooks() -- unchanged\nsearchBooks(q) -- new"]
  end
  Router --> Store
```

## 3. Layering and Boundaries

- The HTTP layer (`src/app.js`) MUST NOT contain filtering logic. It reads `req.query.q` and delegates to `store.searchBooks(q)` or `store.listBooks()` based solely on the presence of `q`.
- All filtering logic — case-insensitive substring matching, year extraction, the 4-digit guard — lives exclusively in `src/store.js`.
- No controller or route file may call `Array.prototype.filter()`, `String.prototype.includes()`, or `String.prototype.toLowerCase()` for search purposes.

## 4. Data Architecture

No new data stores, schemas, or migrations. The `Book` and `Loan` in-memory models are unchanged.

```mermaid
erDiagram
  BOOK {
    int id PK
    string title
    string author
    int year
    bool available
  }
  LOAN {
    int id PK
    int bookId FK
    string borrower
    string lentAt
    string returnedAt
  }
  BOOK ||--o{ LOAN : "lent as"
```

*Functional Design was skipped — no schema changes; existing models shown for reference.*

## 5. API and Integration Contracts

**GET /books** (existing, modified):
- Query param `q` (optional, string)
- With `q` absent: returns all books (unchanged)
- With `q` present (text): returns books where `title` or `author` contains `q` (case-insensitive substring)
- With `q` present (exactly 4 ASCII digits): additionally returns books where `year === Number(q)`
- Always `200 OK`; empty result = `[]`, never `404`

All other endpoints are unchanged.

## 6. Cross-Cutting Decisions

- **Error handling**: unchanged. Existing pattern (typed error objects from store → HTTP codes in router) is preserved.
- **Logging**: none — no logging framework in this project. No change.
- **Secrets / config**: none — no secrets or environment variables involved in the search feature.
- **Security**: no new attack surface. `?q` is a read-only filter on in-memory data; no SQL injection, no filesystem access, no auth boundary crossed.
- **Concurrency**: not applicable — in-memory, single-process, Node.js event loop.

*NFR Requirements and NFR Design were skipped — no new NFR surface.*

## 7. Non-Functional Targets

| Concern | Target | Source | How it is verified |
|---|---|---|---|
| Unfiltered path performance | Unchanged — listBooks() called directly; no filter loop | REQ-NF-01 | AC-1.1.1 test assertion |
| Backward compatibility | GET /books with no ?q returns identical response | REQ-NF-02 | AC-1.1.1 test assertion |
| New dependencies | None | REQ-NF-03 | package.json inspection |

## 8. Infrastructure and Deployment

*Infrastructure Design was skipped — no infrastructure changes.* Existing: Node.js process on PORT (default 3000); in-memory; no persistence.

## 9. Delta from the Existing System

| Area | Before (existing system) | After (this cycle) | Reason |
|---|---|---|---|
| `GET /books` | Always calls `listBooks()` | Reads `?q`; calls `searchBooks(q)` when present, `listBooks()` when absent | REQ-F-01 |
| `store.js` exports | `seed, addBook, listBooks, getBook, lend, giveBack` | Adds `searchBooks(q)` | REQ-F-01 through REQ-F-05 |
| Tests | 3 store tests | 10 tests (3 existing + 7 new: 5 example-based + PBT for invariants) | REQ-F-06 |
| README | Endpoint table without ?q | Endpoint table with ?q description | REQ-F-07 |

## 10. Verifiable Constraints

### ARCH-01 — Route delegation, not filtering
- **Constraint**: The `GET /books` route handler reads `req.query.q` and delegates to `store.searchBooks(q)` when `q` is present and to `store.listBooks()` when it is absent. It contains no filtering logic of its own.
- **Verifiable as**: In `src/app.js`, the route body is a conditional dispatch to `store.searchBooks` or `store.listBooks`. Any call to `Array.prototype.filter`, `String.prototype.includes`, or `String.prototype.toLowerCase` inside a route handler scores 0.
- **Weight**: 0.30
- **Source**: spec/plans/requirements.md REQ-NF-01, REQ-NF-02; architecture.md Section 3

### ARCH-02 — All filtering logic in the store layer
- **Constraint**: Every book-matching operation (case-insensitive substring match, year extraction, the 4-digit guard) is implemented inside `src/store.js`'s `searchBooks` function. No filtering logic appears in `src/app.js` or any other file outside the store.
- **Verifiable as**: `src/app.js` diff contains no filtering expression (no `.filter()`, `.includes()`, `.toLowerCase()`, `regex`). Score 0 if any such expression appears in the router.
- **Weight**: 0.30
- **Source**: architecture.md Section 3; spec/plans/requirements.md REQ-F-02, REQ-F-03

### ARCH-03 — Case-insensitive matching via lowercase normalisation
- **Constraint**: `searchBooks(q)` normalises both the search term and the field value to the same case before comparing. Matching must be symmetric: `searchBooks("MARTIN")` and `searchBooks("martin")` return the same set.
- **Verifiable as**: The implementation calls `.toLowerCase()` (or equivalent) on both the query and the field values before comparing. An implementation that only lowercases one side, or uses a locale-sensitive compare without explicit case-folding, scores 0.
- **Weight**: 0.25
- **Source**: spec/plans/requirements.md REQ-F-02, REQ-F-03; stories.md AC-1.1.3

### ARCH-04 — 4-digit guard for year matching
- **Constraint**: Year matching is triggered if and only if `q` matches the pattern `/^\d{4}$/` (exactly four ASCII digit characters, no more, no less). No other string triggers a comparison against `book.year`.
- **Verifiable as**: The `searchBooks` implementation contains a guard that tests `q` against `/^\d{4}$/` (or equivalent) before comparing against `book.year`. A direct `Number(q)` or `parseInt(q)` comparison against `book.year` without such a guard scores 0; a guard that admits strings shorter or longer than 4 digits also scores 0.
- **Weight**: 0.15
- **Source**: spec/plans/requirements.md REQ-F-04; stories.md AC-1.2.2

## 11. Explicitly Out of Scope

- Persistent storage (database, file system)
- Authentication or authorisation
- Multi-field boolean search operators (AND/OR)
- Fuzzy or phonetic matching
- Pagination of search results
- Any new HTTP endpoints
