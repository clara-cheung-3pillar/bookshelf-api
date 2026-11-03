# Architecture — bookshelf-api: Books Pagination and Sorting Cycle

> **Existing-system context derived locally; Atlas was not consulted.**

**Generated**: 2026-11-03T00:26:11Z
**Version**: 2
**Cycle**: books-pagination-sorting (epic/books-pagination-sorting branch)

---

## 1. System Context

bookshelf-api is a single-process Node.js / Express REST API (in-memory store, no database, no
auth, no external services). This cycle enhances the existing GET /books route with server-side
pagination and sorting; all other components and routes are unchanged.

```mermaid
graph TD
    Client["HTTP Client\n(browser / mobile / curl)"]
    API["bookshelf-api\nNode.js / Express 4.x\n(port 3000)"]
    Store["In-Memory Store\n(Map: books, Map: loans)"]

    Client -->|"GET /books?page=&limit=&sort=&order="| API
    API -->|queryBooks(opts)| Store
    Store -->"{ total, page, limit, data[] }"| API
    API -->|200 OK JSON| Client
```

## 2. Component Architecture

```mermaid
graph LR
    server["src/server.js\nEntry point"]
    app["src/app.js\nRouter\n+ UPDATED: GET /books"]
    store["src/store.js\nIn-memory store\n+ NEW: queryBooks()"]

    server --> app
    server --> store
    app --> store
```

**Delta this cycle**: `src/store.js` gains `queryBooks()`; `src/app.js` GET /books handler updated
to parse/validate params and call it. Response shape changes from array to
`{ total, page, limit, data[] }`. `src/server.js` and all other routes unchanged.

## 3. API Surface (after this cycle)

| Method | Path | Description |
|---|---|---|
| **GET** | **/books** | **UPDATED — paginated, sorted list with total count** |
| GET | /books/:id | Fetch book by ID |
| POST | /books | Add a book |
| POST | /books/:id/loans | Lend a book |
| POST | /loans/:id/return | Return a loan |
| GET | /health | Health check |

**Updated response shape for GET /books**:
```json
{
  "total": 4,
  "page": 1,
  "limit": 20,
  "data": [{ "id": 1, "title": "...", "author": "...", "year": 2017, "available": true }]
}
```

**Query parameters**:
| Param | Type | Default | Validation |
|---|---|---|---|
| `page` | positive integer | `1` | must be >= 1 |
| `limit` | integer 1–50 | `20` | must be in [1, 50] |
| `sort` | enum | `title` | one of: `title`, `author`, `year` |
| `order` | enum | `asc` | one of: `asc`, `desc` |

## 4. Data Flow — GET /books (updated)

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.js
    participant S as store.js

    C->>A: GET /books?page=1&limit=20&sort=title&order=asc
    A->>A: parse & validate query params (allowlist check)
    alt invalid params
        A-->>C: 400 Bad Request {"error":"..."}
    else valid params
        A->>S: queryBooks({page, limit, sort, order})
        S->>S: sort books (allowlist field, locale compare)
        S->>S: slice for page
        S-->>A: {total, data[]}
        A-->>C: 200 OK {total, page, limit, data[]}
    end
```

## 5. Technology Stack (unchanged)

- Runtime: Node.js >= 20
- Framework: Express ^4.19.2
- Test runner: `node:test` + `node:assert` + `node:http` (built-in)
- Store: in-memory Maps (no DB)

## 6. Security Baseline (always enabled)

- `sort` and `order` query parameters validated against an explicit allowlist BEFORE any property access
- No dynamic property access from raw query-string input (prevents prototype pollution)
- Invalid values rejected with 400 before reaching store logic
- No credentials, PII, or stack traces in any response
- No authentication required (public catalogue endpoint)

## 7. Application Design Decisions

| Decision | Choice | Reason |
|---|---|---|
| New function `queryBooks()` in store.js | Separate from `listBooks()` | Backward-compat: existing callers (GET /health) unaffected |
| Response shape change | Object `{total, page, limit, data[]}` | API consumers need total for pagination UI; breaking but scoped to this cycle |
| Allowlist for sort field | Static map `{title, author, year}` | Security — never pass raw input as property key |
| Case-insensitive sort for strings | `localeCompare()` | Consistent ordering regardless of capitalisation |
| Validation location | `src/app.js` handler (before calling store) | Keeps store logic pure; consistent with error-response pattern |
| No new source files | Extends existing `src/store.js` + `src/app.js` | REQ-NF-01; no new runtime deps |

---

## 10. Verifiable Constraints

These constraints are mechanically checked by the J1 evaluation gate against the merged code.

```json
[
  {
    "id": "VC-01",
    "description": "GET /books returns {total, page, limit, data[]} object (not a bare array) with correct pagination for arbitrary page/limit values",
    "weight": 0.35,
    "evidence": "test/books.test.js HTTP tests asserting response shape and correct page slicing"
  },
  {
    "id": "VC-02",
    "description": "GET /books sorts by title/author/year in asc/desc order; string sort is case-insensitive; sort applied before pagination",
    "weight": 0.25,
    "evidence": "test/books.test.js sort/order assertions; store.queryBooks uses localeCompare + allowlist field map"
  },
  {
    "id": "VC-03",
    "description": "GET /books returns 400 for invalid sort, order, page, or limit values; valid params return 200",
    "weight": 0.20,
    "evidence": "test/books.test.js 400-response assertions; app.js allowlist validation"
  },
  {
    "id": "VC-04",
    "description": "store.listBooks() is unchanged; all pre-existing tests pass without modification",
    "weight": 0.10,
    "evidence": "test/books.test.js and test/health.test.js pass without changes; listBooks() still exported"
  },
  {
    "id": "VC-05",
    "description": "No new runtime dependencies added (package.json unchanged)",
    "weight": 0.10,
    "evidence": "package.json diff shows no new entries in dependencies or devDependencies"
  }
]
```
