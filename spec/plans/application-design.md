# Application Design: Add GET /books/count Endpoint

## Status: Not Required — Design Scope Skipped

**Decision**: Application Design is not executed for Iteration 1, Workflow A, Stage "Application Design".

**Reason**: The change is purely additive within an existing component with no new services, business logic, or unclear dependencies. The requirement is fully scoped by user stories and can proceed directly to Code Generation.

---

## Design Scope Analysis

### Context

- **Existing System**: Monolithic Express 4.x REST API (bookshelf-api), `src/app.js`
- **Change Type**: Pure feature addition (new endpoint only)
- **Components Involved**:
  - `src/app.js` — existing Express app instance
  - `src/store.js` — existing service, reused without modification
  - `test/health.test.js` — existing test file, extended with one new test

### No New Components

- No new services, layers, middleware, or classes are introduced.
- No new business logic or data model changes.
- No new dependencies or external integrations.

### No New Interfaces or Contracts

- The endpoint follows the existing REST pattern (synchronous HTTP handler).
- It reuses the existing `store.listBooks()` method; no new service interface is defined.
- Request/response schema is trivial: `GET /books/count` → `{"count": <number>}` (HTTP 200).

### Design Pattern: Route Handler Addition

The design is a direct copy of the existing `/health` endpoint pattern:
