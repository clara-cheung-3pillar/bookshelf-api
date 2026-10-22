> **Existing-system context derived locally; Atlas was not consulted.**

# Code Structure

## Build System

- **Type**: npm
- **Configuration**: `package.json` at the repo root; `"main": "src/server.js"`;
  `"scripts": { "start": "node src/server.js", "test": "node --test test/" }`
- **Engine constraint**: Node.js >= 20 (uses the built-in `node:test` runner)

## Key Modules

```mermaid
graph LR
    server["src/server.js\nEntry point"]
    app["src/app.js\nRouter factory"]
    store["src/store.js\nIn-memory store"]

    server --> app
    server --> store
    app --> store
```

### Existing Files Inventory

- `src/server.js` — Entry point: seeds the store, creates the app, starts the HTTP server
- `src/app.js` — `createApp()` factory: mounts middleware + 5 route handlers, exports the Express app
- `src/store.js` — In-memory store: two `Map` objects (`books`, `loans`), auto-increment ID counters,
  and six functions (`seed`, `addBook`, `listBooks`, `getBook`, `lend`, `giveBack`)
- `test/books.test.js` — 3 unit tests using `node:test` + `node:assert` covering the store layer

> Note: `spec/context-project/existing-knowledge/` is present and is used as a human-curated
> context input to the AIRE workflow — it is not application source.

## Design Patterns

### Factory Function
- **Location**: `src/app.js` (`createApp`)
- **Purpose**: Allows tests to instantiate a fresh app without binding a port
- **Implementation**: Returns a configured `express()` instance; the server calls it in `server.js`

### In-Memory Repository
- **Location**: `src/store.js`
- **Purpose**: Keeps the demo self-contained with no external dependencies
- **Implementation**: Two `Map` objects act as tables; module-level `let` counters mint IDs

## Critical Dependencies

### express
- **Version**: ^4.19.2
- **Usage**: `require('express')` in `src/app.js`
- **Purpose**: HTTP server, routing, and JSON body parsing
