> **Existing-system context derived locally; Atlas was not consulted.**

# Dependencies

## Internal Dependencies

```mermaid
graph LR
    server["src/server.js"]
    app["src/app.js"]
    store["src/store.js"]

    server -->|requires| app
    server -->|requires| store
    app -->|requires| store
```

### src/server.js depends on src/app.js
- **Type**: Runtime
- **Reason**: Calls `createApp()` to obtain the configured Express instance before listening.

### src/server.js depends on src/store.js
- **Type**: Runtime
- **Reason**: Calls `store.seed()` once at startup to populate fixture data.

### src/app.js depends on src/store.js
- **Type**: Runtime
- **Reason**: Every route handler delegates reads and writes to the store.

### test/books.test.js depends on src/store.js
- **Type**: Test
- **Reason**: Unit tests exercise store functions directly (no HTTP layer involved).

## External Dependencies

### express
- **Version**: ^4.19.2
- **Purpose**: HTTP server framework (routing, middleware, JSON body parsing)
- **License**: MIT
- **Used in**: `src/app.js`

## Dev Dependencies
- None declared (test tooling is provided by the Node.js built-in `node:test` and `node:assert` modules)
