> **Existing-system context derived locally; Atlas was not consulted.**

# Code Structure

## Build System
- **Type**: npm
- **Configuration**: `package.json` at repository root
- **Scripts**: `start` → `node src/server.js`; `test` → `node --test test/`
- **Node requirement**: `>=20` (runtime: v22.23.3)

## Key Modules

```mermaid
graph LR
    server["src/server.js\n(entry point)"]
    app["src/app.js\n(createApp)"]
    store["src/store.js\n(data)"]

    server --> app
    server --> store
    app --> store
```

### Existing Files Inventory

- `src/server.js` — Process entry point. Seeds the store, starts the HTTP server on PORT (default 3000).
- `src/app.js` — `createApp()` factory. Registers all routes on an Express instance and returns it. Contains all HTTP-layer logic (status codes, input validation).
- `src/store.js` — In-memory data store. Two `Map` objects (`books`, `loans`) plus auto-increment counters. Exports: `seed`, `addBook`, `listBooks`, `searchBooks` (draft), `getBook`, `lend`, `giveBack`.
- `test/books.test.js` — Node built-in test runner tests for store-layer behaviour. 8 tests (3 existing + 5 for the draft `searchBooks` feature). All passing.

Note: `spec/context-project/existing-knowledge/` is present but empty — it is human-curated context input to the AIRE workflow, not application source.

## Design Patterns

### Factory Function (`createApp`)
- **Location**: `src/app.js`
- **Purpose**: Makes the Express app testable without binding a port; `server.js` calls it then calls `.listen()`.
- **Implementation**: `function createApp() { ... return app; }` exported and required by the server.

### Module-as-singleton store
- **Location**: `src/store.js`
- **Purpose**: Single in-memory state shared across the process; the `seed()` function resets it for tests.
- **Implementation**: Module-level `Map` variables; Node's module cache ensures a single instance per process.

## Critical Dependencies

### express
- **Version**: ^4.19.2 (resolved: 4.x)
- **Usage**: Entire HTTP routing layer in `src/app.js`
- **Purpose**: HTTP server framework; handles routing, JSON body parsing, request/response lifecycle
