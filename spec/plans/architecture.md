# Architecture: bookshelf-api

> **Version**: 2.0.0 · **Generated**: 2026-11-12T18:28:12Z · **AIRE**: v1.0
> **Derived from**: spec/plans/requirements.md (Cycle 2), spec/plans/stories.md (Story 2.1), spec/plans/executions.md (Cycle 2), spec/plans/code-structure.md, spec/plans/component-inventory.md, spec/plans/technology-stack.md, spec/plans/api-documentation.md, previous architecture.md v1 (health-endpoint cycle)
> **Existing-system baseline**: local reverse-engineering set in spec/plans/ (Atlas not consulted) plus the merged cycle-1 change (GET /health)

> **Existing-system context derived locally; Atlas was not consulted.**

Cycle 2 (helix-work/add-get-books-random) adds `GET /books/random`. Functional Design, NFR Requirements, NFR Design, Infrastructure Design and Application Design were skipped for this cycle; the sections below state the existing behaviour where those stages would have contributed.

## 1. System Context

A single-process Node.js / Express REST API with an in-memory store. No database, no authentication, no outbound calls. HTTP clients (scripts, UIs, monitoring probes) call it directly.

```mermaid
C4Context
    title System Context - bookshelf-api (cycle 2)
    Person(consumer, "API consumer", "Client app, script or developer")
    Person(operator, "Service operator", "Monitoring or load balancer probe")
    System(api, "bookshelf-api", "Node.js and Express REST API with an in-memory store")
    Rel(consumer, api, "GET /books, GET /books/random (new), POST /books ...", "HTTP JSON")
    Rel(operator, api, "GET /health", "HTTP JSON")
```

## 2. Component Inventory

| Component | Responsibility | Status | Source |
|---|---|---|---|
| `src/server.js` | Entry point: seeds the store, starts listening | existing | code-structure.md |
| `src/app.js` | `createApp()`: Express app and every route | modified (new `GET /books/random` route) | Story 2.1 |
| `src/store.js` | In-memory books and loans (`listBooks`, `getBook`, ...) | existing (unchanged) | component-inventory.md |
| `test/books-random.test.js` | Unit tests for `GET /books/random` | new | Story 2.1 AC-5 |
| `package.json` | npm scripts and dependencies | modified (test script) | REQ-NF-07 |

```mermaid
flowchart TB
    subgraph entry["Entry layer"]
        server["src/server.js (existing)"]
    end
    subgraph http["HTTP layer"]
        app["src/app.js createApp (modified)"]
        random["GET /books/random (new)"]
        byid["GET /books/:id (existing)"]
    end
    subgraph data["Data layer"]
        store["src/store.js (existing, unchanged)"]
    end
    server --> app
    server --> store
    app --> random
    app --> byid
    random -->|listBooks| store
    byid -->|getBook| store
```

## 3. Layering and Boundaries

- Routes live only in `src/app.js` inside `createApp()`. Route handlers read and write data only through functions exported by `src/store.js`; they never touch the store's internal Maps.
- `src/store.js` knows nothing about HTTP.
- Specific literal paths under `/books/` (`/books/random`) MUST be registered before the parameterised `/books/:id` route, because Express matches in registration order.

## 4. Data Architecture

No change. In-memory `Map`s for books and loans in `src/store.js`, reset on restart. `GET /books/random` only reads via `listBooks()`. No schema, migration or transaction boundary is introduced, so no ER diagram is drawn.

## 5. API and Integration Contracts

| Method | Path | Success | Errors | Auth |
|---|---|---|---|---|
| GET | /books | 200 Book[] | — | none |
| **GET** | **/books/random** (new) | **200 Book** (one book, picked uniformly at random from `listBooks()`) | **404 `{ "error": "No books" }`** when the store is empty | none |
| GET | /books/:id | 200 Book | 404 `{ "error": "Book not found" }` | none |
| POST | /books | 201 Book | 400 | none |
| POST | /books/:id/loans | 201 Loan | 400, 404, 409 | none |
| POST | /loans/:id/return | 200 Loan | 404 | none |
| GET | /health | 200 `{ status, uptimeSeconds, bookCount }` | — | none |

Book shape: `{ id: number, title: string, author: string, year: number|undefined, available: boolean }`. Error model: JSON `{ "error": "<fixed message>" }`, no stack details. No versioning.

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.js
    participant S as store.js
    C->>A: GET /books/random
    A->>S: listBooks()
    S-->>A: Book[]
    alt no books
        A-->>C: 404 {"error":"No books"}
    else one or more books
        A->>A: index = floor(Math.random() * length)
        A-->>C: 200 Book
    end
```

## 6. Cross-Cutting Decisions

- **AuthN/AuthZ**: none on any route (existing decision, unchanged).
- **Errors**: fixed JSON error messages; Express default handler for unexpected errors (unchanged).
- **Randomness**: `Math.random()`; the pick is not security-relevant, so a CSPRNG is not required (REQ-NF-08).
- **Logging, config, observability, resilience**: unchanged (startup log line, `PORT` env var, `GET /health`).

## 7. Non-Functional Targets

| Concern | Target | Source | How it is verified |
|---|---|---|---|
| Size of change | One route in `src/app.js`; no change to `src/store.js`; no new runtime dependency | REQ-NF-05 | Diff review |
| Test toolchain | `node:test` + `node:assert` only | REQ-NF-06 | `package.json` diff, test imports |
| Test runnability | `npm test` passes on the current Node version | REQ-NF-07 | `npm test` exit code 0 |
| Security | No auth change, no new fields, fixed error text | REQ-NF-08 | Security Baseline review |

## 8. Infrastructure and Deployment

Unchanged: one Node.js >= 20 process, `npm start`, port from `PORT` (default 3000). Infrastructure Design skipped.

## 9. Delta from the Existing System

| Area | Before | After | Reason |
|---|---|---|---|
| API | No random-book endpoint | `GET /books/random` returns one random book or 404 `{ "error": "No books" }` | Story 2.1 |
| Routing | `/books/random` would hit `/books/:id` and return 404 "Book not found" | Literal route registered before `/books/:id` | REQ-F-11 |
| Tooling | `npm test` = `node --test test/` (fails on Node 26) | `node --test test/*.js` | REQ-NF-07 |

## 10. Verifiable Constraints

### ARCH-01: Route placement and order
- **Constraint**: The `GET /books/random` handler is defined in `src/app.js` inside `createApp()` and registered before `app.get('/books/:id', ...)`.
- **Verifiable as**: In the diff, the route is in `src/app.js` and appears above the `/books/:id` route; score 0 if it is in another file or registered after `/books/:id`.
- **Weight**: 0.30
- **Source**: requirements.md REQ-F-11; Section 3

### ARCH-02: Store access through exported functions only
- **Constraint**: The handler obtains books only through `store.listBooks()` and `src/store.js` is not modified.
- **Verifiable as**: The diff shows no change to `src/store.js` and the handler does not reach into store internals; score 0 otherwise.
- **Weight**: 0.25
- **Source**: requirements.md REQ-NF-05; Section 3

### ARCH-03: Error contract
- **Constraint**: An empty store yields `res.status(404).json({ error: 'No books' })` and no other error shape.
- **Verifiable as**: The handler's empty branch returns status 404 with exactly the body `{ error: 'No books' }`; score 0 if the status, key or text differ or a stack or exception detail is returned.
- **Weight**: 0.25
- **Source**: requirements.md REQ-F-10, REQ-NF-08; Section 5

### ARCH-04: No new dependencies, built-in test toolchain
- **Constraint**: `package.json` `dependencies`/`devDependencies` are unchanged and the new tests import only `node:` built-ins and project modules.
- **Verifiable as**: The diff adds no dependency entry and no third-party `require` in `test/`; score 0 otherwise.
- **Weight**: 0.20
- **Source**: requirements.md REQ-NF-05, REQ-NF-06

Weight sum: 0.30 + 0.25 + 0.25 + 0.20 = 1.00

## 11. Explicitly Out of Scope

- Filtering or weighting the random pick (for example, only available books)
- Returning several books, or seeded or deterministic randomness via the API
- Persistence, authentication, rate limiting
