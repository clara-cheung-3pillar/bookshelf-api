> *Existing-system context derived locally; Atlas was not consulted.*

# Code Structure

## Build System
- **Type**: npm
- **Configuration**: `package.json` — `"test": "node --test test/"`, `"start": "node src/server.js"`
- **Node.js engine**: `>=20` (uses built-in `node:test` runner)

## Key Modules

```mermaid
classDiagram
    class server {
        +main() void
    }
    class app {
        +createApp() Express
    }
    class store {
        +seed() void
        +addBook(book) Book
        +listBooks() Book[]
        +getBook(id) Book|null
        +lend(bookId, borrower) LendResult
        +giveBack(loanId) GiveBackResult
    }
    server --> app : createApp()
    server --> store : seed()
    app --> store : lend(), giveBack(), listBooks(), getBook(), addBook()
```

### Existing Files Inventory
- `src/server.js` — Entry point; seeds the store; starts the HTTP listener
- `src/app.js` — Express route definitions; input validation; error mapping
- `src/store.js` — In-memory Maps for books and loans; all state mutation functions
- `test/books.test.js` — Unit tests using the built-in `node:test` runner (3 tests, all passing)
- `package.json` — Project manifest, scripts, and dependency declarations

Note: a `spec/context-project/existing-knowledge/` folder is present in the repo and is used as human-curated context input to the AIRE workflow — it is not application source code.

## Design Patterns

### Module-Per-Layer
- **Location**: `src/app.js` (route/controller) + `src/store.js` (data layer)
- **Purpose**: Separation of routing concerns from state management
- **Implementation**: `createApp` factory function in `app.js` accepts no arguments; it imports `store` directly

### Factory Function
- **Location**: `src/app.js` — `createApp()`
- **Purpose**: Allows the app to be created without binding a port; enables test isolation
- **Implementation**: Returns a configured Express app; the server calls `.listen()` separately

### In-Memory Store with Reset
- **Location**: `src/store.js` — `seed()`
- **Purpose**: Test isolation; `seed()` clears all maps and resets ID counters
- **Implementation**: Module-level `Map` instances reset by `seed()`

## Critical Dependencies

### express ^4.19.2
- **Version**: ^4.19.2
- **Usage**: All five route handlers in `src/app.js`
- **Purpose**: HTTP request routing and JSON body parsing
