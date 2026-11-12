# Architecture: bookshelf-api

> **Version**: 2.0.0 · **Generated**: 2026-11-12T17:49:20Z · **AIRE**: v1.0
> **Derived from**: spec/plans/requirements.md (Current Cycle), spec/plans/stories.md, spec/plans/executions.md, spec/plans/atlas-deep-dive.md, spec/plans/component-inventory.md, spec/plans/technology-stack.md, src/ at commit 57bf038 (adds GET /health, not in the RE docs)
> **Existing-system baseline**: local reverse-engineering documents in spec/plans/ (2026-10-22, commit 5de0457) plus the merged GET /health route
> **Existing-system context derived locally; Atlas was not consulted.**

Cycle: books-oldest — Add GET /books/oldest. Design stages Application, Functional, NFR and Infrastructure were all skipped (spec/plans/executions.md); every decision below comes from the approved requirements and the existing code. Version 1 (health-endpoint cycle) is in git history at 57bf038.

## 1. System Context

bookshelf-api is one Node.js process serving a JSON REST API over an in-memory store. No database, no authentication, no outbound calls. This cycle adds one read-only endpoint for API consumers.

```mermaid
C4Context
    title System Context - bookshelf-api
    Person(consumer, "API Consumer", "Developer, script or monitoring tool calling the API")
    System(api, "bookshelf-api", "Node.js 20 and Express 4, in-memory store")
    Rel(consumer, api, "HTTP JSON", "GET /books/oldest is new, all other routes existing")
```

The API Consumer calls bookshelf-api over HTTP and receives JSON. bookshelf-api calls nothing outside its own process.

## 2. Component Inventory

| Component | Responsibility | Status | Source |
|---|---|---|---|
| `src/server.js` | Seeds the store and starts the HTTP listener | existing | component-inventory.md |
| `src/app.js` | Express app factory; all routes and HTTP error mapping | modified — adds GET /books/oldest | REQ-F-07, REQ-F-08, REQ-F-12 |
| `src/store.js` | In-memory books and loans; all data access | modified — adds a read-only oldest-book lookup | REQ-F-09, REQ-F-10, REQ-F-11, REQ-NF-07 |
| `test/books-oldest.test.js` | Unit and HTTP tests for the new endpoint | new | REQ-F-13, REQ-NF-05 |
| `README.md` | Endpoint table | modified | REQ-NF-07 |

```mermaid
flowchart TB
    subgraph Entry["Entry layer"]
        server["src/server.js (existing)"]
    end
    subgraph HTTP["HTTP layer"]
        app["src/app.js (modified: GET /books/oldest)"]
    end
    subgraph Data["Data layer"]
        store["src/store.js (modified: oldest-book lookup)"]
    end
    subgraph Tests["Tests"]
        t["test/books-oldest.test.js (new)"]
    end
    server --> app
    server --> store
    app --> store
    t --> app
    t --> store
```

## 3. Layering and Boundaries

- The HTTP layer (`src/app.js`) parses requests, calls store functions and maps results to status codes. It holds no data-selection logic: it never iterates, filters or sorts books itself.
- The data layer (`src/store.js`) owns all access to the `books` and `loans` maps. Its query functions return plain values or `null`; they never know about HTTP.
- Forbidden: route handlers reading the store's internal maps; store functions building HTTP responses.
- Route order is part of the contract: fixed paths under `/books/` are registered before the parameterised `/books/:id`.

## 4. Data Architecture

- Store: the existing in-memory `Map` of books (`id`, `title`, `author`, `year`, `available`). Unchanged schema, no migration. No ER diagram: no store or schema is introduced or changed.
- The new lookup is read-only: it scans the books, never mutates the map or any book, and returns the chosen book or `null`.
- A "usable" year is an integer (`Number.isInteger(year)`); other values are skipped (REQ-F-11). Ties on the smallest year go to the lowest `id` (REQ-F-10).
- Data resets on restart, as today.

## 5. API and Integration Contracts

| Method | Path | Success | Errors | Auth |
|---|---|---|---|---|
| GET | `/books/oldest` (new) | `200` — one book object `{ id, title, author, year, available }` | `404` — `{ "error": "No books found" }` when no book has an integer year (including an empty store) | none |
| GET | `/books`, `/books/:id`, `/health`; POST `/books`, `/books/:id/loans`, `/loans/:id/return` | unchanged | unchanged | none |

- Error model: the API-wide `{ "error": "<message>" }` shape, nothing else in the body.
- Versioning: none (unversioned API, additive change).

```mermaid
sequenceDiagram
    participant C as API Consumer
    participant A as app.js
    participant S as store.js
    C->>A: GET /books/oldest
    A->>S: oldest-book lookup
    alt a book has an integer year
        S-->>A: book (smallest year, lowest id on ties)
        A-->>C: 200 book JSON
    else empty store or no integer years
        S-->>A: null
        A-->>C: 404 error No books found
    end
```

## 6. Cross-Cutting Decisions

- AuthN/AuthZ: none, as for every existing route (unchanged; out of scope).
- Errors: `res.status(404).json({ error: ... })`, matching existing routes; Express's default handler is untouched.
- Logging, config, secrets, observability: unchanged; the endpoint reads no configuration and logs nothing.
- Resilience and idempotency: a pure read; safe to repeat. Resiliency Baseline not enabled.

## 7. Non-Functional Targets

| Concern | Target | Source | How it is verified |
|---|---|---|---|
| Change size | Store function + route + one test file + README row; no new files in `src/` | REQ-NF-07 | Diff review (ARCH-05) |
| Dependencies | No new runtime or dev dependencies | REQ-NF-05 | `package.json` diff (ARCH-05) |
| Regression | Existing routes and tests unchanged and passing | REQ-NF-06 | `npm test` full run (ARCH-06) |
| Security | No input, read-only, no internal detail in errors | REQ-NF-08 | Security Baseline review, J2 |
| Coverage | Changed lines at or above `unitTestCoverageMin` (80) | tests/.evals/config.json | Coverage run in dev-implement |

## 8. Infrastructure and Deployment

Unchanged: one Node.js process (`npm start`, port from `PORT`, default 3000), no external dependencies, no CI pipeline (CI/CD opt-out). Infrastructure Design was skipped: no deployment, networking, storage or scaling change.

## 9. Delta from the Existing System

| Area | Before | After | Reason |
|---|---|---|---|
| API surface | No way to ask for the oldest book | `GET /books/oldest` → 200 book or 404 `No books found` | REQ-F-07, REQ-F-08, REQ-F-12 |
| Store | List, get, add, lend, return | Plus a read-only oldest-book lookup (smallest integer year, lowest id on ties, `null` when none) | REQ-F-09, REQ-F-10, REQ-F-11 |
| Route order | `/books/:id` is the only `/books/<x>` GET route | `/books/oldest` registered before `/books/:id` | REQ-F-07 |
| Tests | `books.test.js`, `health.test.js` | Plus `books-oldest.test.js` | REQ-F-13 |
| README | Endpoint table without `/health` or `/books/oldest` | Lists `GET /books/oldest` | REQ-NF-07 |

## 10. Verifiable Constraints

### ARCH-01: Route order
- **Constraint**: Register `GET /books/oldest` in `src/app.js` before `GET /books/:id`.
- **Verifiable as**: in `src/app.js`, the `app.get('/books/oldest', ...)` call appears above `app.get('/books/:id', ...)`; score 0 if it is missing, below it, or the word `oldest` is special-cased inside the `/books/:id` handler.
- **Weight**: 0.25
- **Source**: spec/plans/requirements.md REQ-F-07

### ARCH-02: Selection lives in the store
- **Constraint**: Put the oldest-book selection (year filter, minimum, tie-break) in a function exported from `src/store.js`; the route only calls it and maps its result to a status.
- **Verifiable as**: `src/store.js` exports the lookup and the `/books/oldest` handler in `src/app.js` contains no loop, `filter`, `sort`, `reduce` or year comparison over books; score 0 if the handler selects the book itself.
- **Weight**: 0.25
- **Source**: spec/plans/requirements.md REQ-NF-07; Section 3

### ARCH-03: Read-only lookup
- **Constraint**: Keep the lookup free of side effects on store state.
- **Verifiable as**: the lookup never calls `set`, `delete` or `clear` on the books map, never assigns to a book's fields, and never sorts the store's internal collection in place; score 0 on any such mutation.
- **Weight**: 0.15
- **Source**: spec/plans/requirements.md REQ-NF-08; Section 4

### ARCH-04: Error model
- **Constraint**: Answer "no oldest book" with `404` and the body `{ error: 'No books found' }` only.
- **Verifiable as**: the handler's no-result branch is `res.status(404).json({ error: 'No books found' })` (or equivalent with exactly that body); score 0 if the status or message differs, extra fields are added, or an error or stack is sent.
- **Weight**: 0.15
- **Source**: spec/plans/requirements.md REQ-F-12, REQ-NF-08

### ARCH-05: Footprint
- **Constraint**: Change only `src/app.js` and `src/store.js` in `src/`, and add no dependencies.
- **Verifiable as**: the diff adds no file under `src/` and leaves `dependencies` and `devDependencies` in `package.json` unchanged; score 0 otherwise.
- **Weight**: 0.10
- **Source**: spec/plans/requirements.md REQ-NF-05, REQ-NF-07

### ARCH-06: Test placement and toolchain
- **Constraint**: Put the new tests in `test/` using `node:test` and `node:assert`, leaving existing tests unmodified.
- **Verifiable as**: new test code lives under `test/` and imports only `node:test`, `node:assert`, `node:http` and project modules, and the diff does not change `test/books.test.js` or `test/health.test.js`; score 0 otherwise.
- **Weight**: 0.10
- **Source**: spec/plans/requirements.md REQ-F-13, REQ-NF-05, REQ-NF-06

Weight sum: 0.25 + 0.25 + 0.15 + 0.15 + 0.10 + 0.10 = 1.00

## 11. Explicitly Out of Scope

- Returning several books, or ranking books by age
- Validating or coercing `year` on `POST /books`
- Query parameters on the new endpoint
- Persistence, authentication, rate limiting, caching
