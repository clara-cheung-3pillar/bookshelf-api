> _Existing-system context derived locally; Atlas was not consulted._

# Code Structure

## Build System

- **Type**: npm
- **Configuration**: `package.json` at repository root
- **Test command**: `node --test test/` (Node.js built-in test runner)
- **Start command**: `node src/server.js`
- **Node.js requirement**: >=20

## Key Modules

```mermaid
graph LR
    server["src/server.js\n(bootstrap)"]
    app["src/app.js\n(routes)"]
    store["src/store.js\n(data)"]

    server --> app
    server --> store
    app --> store
```

### Existing Files Inventory

- `src/server.js` — Entry point: seeds store, starts HTTP listener on PORT (default 3000)
- `src/app.js` — Express application factory (`createApp`): defines all 5 HTTP routes, input validation, error responses
- `src/store.js` — In-memory store: two `Map`s (books, loans), ID counters, `seed/addBook/listBooks/getBook/lend/giveBack` functions
- `test/books.test.js` — Unit tests using Node.js built-in `node:test` runner (3 passing tests)
- `package.json` — Project manifest, dependencies (only `express ^4.19.2`), scripts

**Note**: A `spec/context-project/existing-knowledge/` folder is present and used as human-curated context input to the AIRE workflow — it is not application source.

## Design Patterns

### Factory Function
- **Location**: `src/app.js` — `createApp()`
- **Purpose**: Returns a configured Express app; separates app construction from server startup, enabling testability
- **Implementation**: `module.exports = { createApp }`; `server.js` calls it once

### In-Memory Repository
- **Location**: `src/store.js`
- **Purpose**: Provides a simple persistence interface behind functions; swap for a database layer without touching the routes
- **Implementation**: `Map`-backed, auto-incrementing IDs, exported as plain functions

## Critical Dependencies

### express ^4.19.2
- **Usage**: `src/app.js` — routing, middleware (`express.json()`), request/response handling
- **Purpose**: HTTP server framework
