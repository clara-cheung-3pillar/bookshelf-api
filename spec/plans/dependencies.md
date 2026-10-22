> *Existing-system context derived locally; Atlas was not consulted.*

# Dependencies

## Internal Dependencies

```mermaid
graph TD
    server["src/server.js"] --> app["src/app.js"]
    server --> store["src/store.js"]
    app --> store
    test["test/books.test.js"] --> store
```

### server.js depends on app.js
- **Type**: Runtime
- **Reason**: Calls `createApp()` to obtain the configured Express application

### server.js depends on store.js
- **Type**: Runtime
- **Reason**: Calls `store.seed()` to populate initial data before starting

### app.js depends on store.js
- **Type**: Runtime
- **Reason**: All route handlers delegate reads and writes to the store

### test/books.test.js depends on store.js
- **Type**: Test
- **Reason**: Tests exercise store functions directly without going through HTTP

## External Dependencies

### express ^4.19.2
- **Version**: ^4.19.2
- **Purpose**: HTTP server framework — routing, body parsing
- **License**: MIT

## Dev / Peer Dependencies
None declared (test runner is Node.js built-in)
