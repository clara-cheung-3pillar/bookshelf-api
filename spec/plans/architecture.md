# Architecture — bookshelf-api: Books Pagination and Sorting Cycle

> **Existing-system context derived locally; Atlas was not consulted.**

**Generated**: 2026-11-02T22:34:57Z
**Version**: 2
**Cycle**: books-pagination-sorting (epic/books-pagination-sorting branch)
**Derived from**: spec/plans/requirements.md, spec/plans/stories.md, spec/plans/api-documentation.md, spec/plans/code-structure.md

---

## 1. System Context

bookshelf-api is a single-process Node.js / Express REST API (in-memory store, no database, no
auth, no external services). This cycle modifies the existing `GET /books` route to add pagination
and sorting, and changes its response envelope.

```mermaid
graph TD
    Client["HTTP Client\n(browser / curl / frontend)\n(existing)"]
    API["bookshelf-api\nNode.js / Express 4.x\n(port 3000)\n(existing — modified)"]
    Store["In-Memory Store\n(Map: books, Map: loans)\n(existing — modified)"]

    Client -->|GET /books?page=P&limit=L&sort=F&order=D| API
    API -->|queryBooks(params)| Store
    Store -->|Book[]| API
    API -->|200 OK { data, total, page, limit }| Client
    API -->|400 Bad Request { error }| Client
```

## 2. Component Architecture

```mermaid
graph LR
    server["src/server.js\nEntry point\n(existing — unchanged)"]
    app["src/app.js\nRouter\n(existing — modified:\nGET /books handler)"]
    store["src/store.js\nIn-memory store\n(existing — modified:\nqueryBooks helper)"]

    server --> app
    server --> store
    app --> store
```

**Delta this cycle**: `src/app.js` GET /books handler rewritten; `src/store.js` gains `queryBooks()` helper. `src/server.js` unchanged.

## 3. API Surface (after this cycle)

| Method | Path | Description | Change |
|---|---|---|---|
| GET | /books | List books (paginated + sorted) | **MODIFIED** — new query params, new response envelope |
| GET | /books/:id | Fetch book by ID | unchanged |
| POST | /books | Add a book | unchanged |
| POST | /books/:id/loans | Lend a book | unchanged |
| POST | /loans/:id/return | Return a loan | unchanged |
| GET | /health | Health check | unchanged (prior cycle) |

### GET /books — New Contract

**Query parameters** (all optional):

| Param | Type | Allowed values | Default |
|---|---|---|---|
| `page` | integer | ≥ 1 | `1` |
| `limit` | integer | ≥ 1 | `10` |
| `sort` | string | `title`, `author`, `year` | omit → insertion order |
| `order` | string | `asc`, `desc` | `asc` |

**Response 200**:
```json
{
  "data":  [{ "id": 1, "title": "...", "author": "...", "year": 2017, "available": true }],
  "total": 4,
  "page":  1,
  "limit": 10
}
```

**Response 400** (invalid param):
```json
{ "error": "Invalid sort field: isbn. Allowed: title, author, year" }
```

## 4. Data Flow — GET /books (paginated + sorted)

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.js (modified)
    participant S as store.js (modified)

    C->>A: GET /books?page=1&limit=10&sort=title&order=asc
    A->>A: validate + parse query params
    alt invalid params
        A-->>C: 400 { error }
    else valid
        A->>S: queryBooks({ page, limit, sort, order })
        S-->>A: { data: Book[], total: N }
        A-->>C: 200 { data, total, page, limit }
    end
```

## 5. Technology Stack (unchanged)

- Runtime: Node.js >= 20
- Framework: Express ^4.19.2
- Test runner: `node:test` + `node:assert` (built-in)
- Store: in-memory Maps (no DB)

## 6. Security Baseline (always enabled)

- Input validation: `page`, `limit`, `sort`, `order` validated before use; invalid inputs rejected with 400 (no stack traces)
- No credentials, PII, or stack traces returned in any response
- No authentication required
- No new npm dependencies; no new attack surface

## 7. Application Design Decisions

| Decision | Choice | Reason |
|---|---|---|
| Sort/filter/slice location | `store.queryBooks()` helper | Keeps route handler thin; consistent with existing store pattern |
| Validation location | Route handler in `src/app.js` (before calling store) | Fast-fail before any processing |
| Default page size | 10 | Sensible for a demo API; explicit in the response envelope so clients always know |
| `total` semantics | Count of ALL books before slicing | Lets clients compute total pages without a second request |
| No new npm packages | In-memory JS sort + Array.slice | REQ-NF-02; no dep bloat for a demo |

## 9. Delta from the Existing System

| Area | Before (prior cycle) | After | Reason |
|---|---|---|---|
| GET /books response | bare `Book[]` array | `{ data, total, page, limit }` envelope | REQ-F-05 |
| GET /books query params | none | `page`, `limit`, `sort`, `order` | REQ-F-01 through REQ-F-04 |
| store.js | `listBooks()` returns all books | `queryBooks(params)` added; `listBooks()` preserved | backward compat with /health route |

---

## 10. Verifiable Constraints

These constraints are mechanically checked by the J1 evaluation gate against the merged code.

```json
[
  {
    "id": "VC-01",
    "description": "GET /books with no params returns { data, total, page, limit } — not a bare array",
    "weight": 0.30,
    "evidence": "test/books.test.js asserts response has data array, total number, page and limit fields"
  },
  {
    "id": "VC-02",
    "description": "GET /books?page=2&limit=2 returns the correct slice of books",
    "weight": 0.20,
    "evidence": "test/books.test.js pagination slicing test"
  },
  {
    "id": "VC-03",
    "description": "GET /books?sort=title returns books sorted by title ascending; sort=year&order=desc returns books sorted by year descending",
    "weight": 0.25,
    "evidence": "test/books.test.js sort assertions"
  },
  {
    "id": "VC-04",
    "description": "GET /books with invalid sort, page<1, or limit<1 returns 400 with an error field",
    "weight": 0.15,
    "evidence": "test/books.test.js invalid-param 400 assertions"
  },
  {
    "id": "VC-05",
    "description": "All pre-existing tests continue to pass; no new npm dependencies introduced",
    "weight": 0.10,
    "evidence": "node --test test/*.test.js reports 0 failures; package.json unchanged"
  }
]
```

**Weight sum**: 0.30 + 0.20 + 0.25 + 0.15 + 0.10 = **1.00** ✓

## 11. Explicitly Out of Scope

- Sorting or filtering by fields other than `title`, `author`, `year`
- Persistent storage or database
- Authentication on `GET /books`
- Changes to any other existing route
