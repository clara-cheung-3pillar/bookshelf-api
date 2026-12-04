# Architecture: bookshelf-api (GET /books/count Endpoint)

> **Version**: 1.0.0 · **Generated**: 2026-11-12T10:30:00Z · **AIRE**: v1
>
> **Derived from**: 
> - `spec/plans/epic-brief.md` (feature scope)
> - `spec/plans/requirements.md` (functional + non-functional requirements)
> - `spec/plans/stories.md` (user stories and ACs)
> - `spec/plans/application-design.md` (skipped; change is purely additive)
> - `spec/plans/functional-design.md` (business logic minimal; no new entities)
> - `spec/plans/nfr.md` (NFR analysis: no constraints beyond code patterns)
> - `spec/plans/infrastructure-design.md` (no new infrastructure required)
> - `runtime-artifacts/aire-state.md` (project context, team_size=2)
>
> **Existing-system baseline**: bookshelf-api monolithic Express 4.x REST API (Iteration 1 reverse-engineering complete; see `spec/plans/existing-system.md`)

---

## 1. System Context

**bookshelf-api** is a lightweight Node.js/Express REST service that exposes a bookstore's catalog. The new GET /books/count endpoint extends this service with a simple query operation: return the total number of books in the store.

```mermaid
C4Context
    title System Context: bookshelf-api
    
    Person(user, "API Consumer", "Calls REST endpoints")
    System(api, "bookshelf-api", "Express 4.x REST server\nIn-memory BookStore")
    Rel(user, api, "GET /books\nGET /health\nGET /books/count (NEW)")
```

**System Responsibility**: 
- Maintain an in-memory catalog of books
- Expose CRUD and query endpoints over HTTP
- Support integration testing via npm test runner

**External Dependencies**: None. The system is self-contained with no databases, message queues, or external services.

**Audiences**:
- API consumers: code or tools calling REST endpoints
- API developers: implement and test endpoints
- Operations: run the monolithic Node.js process

---

## 2. Component Inventory

| Component | Responsibility | Status | Source |
|-----------|---|---|---|
| **Express Router (src/app.js)** | Register routes, dispatch HTTP requests to handlers | Modified (add GET /books/count route) | Workspace Detection + existing codebase |
| **BookStore Service (src/store.js)** | In-memory data store; provide `listBooks()` method to retrieve all books | Existing (no change) | Existing codebase; reused by new endpoint |
| **Health Handler (src/app.js, GET /health)** | Reference implementation; pattern to copy for /books/count | Existing (no change) | Existing codebase |
| **Count Handler (src/app.js, GET /books/count)** | NEW: Query store, count books, return JSON | New | Story 1.1 implementation |
| **Integration Test Suite (test/health.test.js)** | Verify endpoint correctness | Modified (add one test for /books/count) | Story 1.2 test code |
| **npm Test Runner (Node.js)** | Execute unit and integration tests | Existing (no change) | Existing codebase; unchanged configuration |

**Component Diagram** (Express app layer with handler functions and service integration):

```mermaid
flowchart TB
    subgraph app["Express Application (src/app.js)"]
        router["HTTP Router"]
        health_h["Health Handler<br/>(GET /health)"]
        count_h["Count Handler<br/>(GET /books/count) [NEW]"]
        router -->|GET /health| health_h
        router -->|GET /books/count| count_h
    end
    
    subgraph service["Service Layer (src/store.js)"]
        store["BookStore<br/>listBooks()"]
    end
    
    health_h -->|call| store
    count_h -->|call| store
    
    subgraph test["Test Layer (test/)"]
        health_test["health.test.js<br/>3 health tests + 1 count test [NEW]"]
    end
    
    health_test -.->|calls| router
```

**Legend**:
- `[NEW]` = added in this iteration
- Solid arrows = code dependencies
- Dashed arrows = test-time calls

---

## 3. Layering and Boundaries

### Permitted Dependencies
