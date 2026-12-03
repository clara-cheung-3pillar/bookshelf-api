# Architecture — bookshelf-api: Health Endpoint Cycle

> **Existing-system context derived locally; Atlas was not consulted.**

**Generated**: 2026-10-22T05:14:02Z
**Version**: 1
**Cycle**: health-endpoint (epic/health-endpoint branch)

---

## 1. System Context

bookshelf-api is a single-process Node.js / Express REST API (in-memory store, no database, no
auth, no external services). This cycle adds one read-only health endpoint; all other components
are unchanged.

```mermaid
graph TD
    Client["HTTP Client\n(curl / load balancer / monitoring)"]
    API["bookshelf-api\nNode.js / Express 4.x\n(port 3000)"]
    Store["In-Memory Store\n(Map: books, Map: loans)"]
    Runtime["Node.js Runtime\nprocess.uptime()"]

    Client -->|GET /health| API
    API -->|listBooks().length| Store
    API -->|process.uptime()| Runtime
    API -->|200 OK JSON| Client
```

## 2. Component Architecture

```mermaid
graph LR
    server["src/server.js\nEntry point"]
    app["src/app.js\nRouter\n+ NEW: GET /health"]
    store["src/store.js\nIn-memory store\n(unchanged)"]

    server --> app
    server --> store
    app --> store
```

**Delta this cycle**: one route added to `src/app.js`. `src/store.js` and `src/server.js` unchanged.

## 3. API Surface (after this cycle)

| Method | Path | Description |
|---|---|---|
| GET | /books | List all books |
| GET | /books/:id | Fetch book by ID |
| POST | /books | Add a book |
| POST | /books/:id/loans | Lend a book |
| POST | /loans/:id/return | Return a loan |
| **GET** | **/health** | **NEW — health check** |

## 4. Data Flow — Health Endpoint

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.js
    participant S as store.js (read-only)
    participant R as Node.js Runtime

    C->>A: GET /health
    A->>S: listBooks()
    S-->>A: Book[]
    A->>R: process.uptime()
    R-->>A: seconds (float)
    A-->>C: 200 OK {"status":"ok","uptimeSeconds":N,"bookCount":M}
```

## 5. Technology Stack (unchanged)

- Runtime: Node.js >= 20
- Framework: Express ^4.19.2
- Test runner: `node:test` + `node:assert` (built-in)
- Store: in-memory Maps (no DB)

## 6. Security Baseline (always enabled)

- Endpoint returns only non-sensitive operational data (uptime, book count)
- No credentials, PII, or stack traces in the response
- No authentication required (internal health probe)
- No new attack surface beyond the existing Express server

## 7. Application Design Decisions

| Decision | Choice | Reason |
|---|---|---|
| Implementation location | `src/app.js` — new route | Consistent with all other routes; no new files |
| Uptime source | `process.uptime()` | Built-in, reliable, no deps |
| Book count source | `store.listBooks().length` | Reuses existing exported function |
| No new source files | Single route addition | "Keep it small" principle + REQ-NF-01 |

---

## 10. Verifiable Constraints

These constraints are mechanically checked by the J1 evaluation gate against the merged code.

```json
[
  {
    "id": "VC-01",
    "description": "GET /health returns HTTP 200 with JSON body containing status, uptimeSeconds and bookCount",
    "weight": 0.40,
    "evidence": "test/health.test.js assertions on statusCode, body.status, body.uptimeSeconds, body.bookCount"
  },
  {
    "id": "VC-02",
    "description": "Implementation is confined to a single route in src/app.js; no new files created in src/",
    "weight": 0.25,
    "evidence": "git diff epic/health-endpoint main -- src/ shows only src/app.js modified"
  },
  {
    "id": "VC-03",
    "description": "No new npm dependencies introduced (package.json devDependencies and dependencies unchanged)",
    "weight": 0.20,
    "evidence": "package.json diff shows no new entries"
  },
  {
    "id": "VC-04",
    "description": "All pre-existing tests continue to pass after adding the health endpoint",
    "weight": 0.15,
    "evidence": "node --test test/*.test.js reports 0 failures"
  }
]
```

**Weight sum**: 0.40 + 0.25 + 0.20 + 0.15 = **1.00** ✓
