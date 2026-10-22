> _Existing-system context derived locally; Atlas was not consulted._

# Dependencies

## Internal Dependencies

```mermaid
graph LR
    server["src/server.js"]
    app["src/app.js"]
    store["src/store.js"]
    test["test/books.test.js"]

    server -->|"require"| app
    server -->|"require"| store
    app -->|"require"| store
    test -->|"require"| store
```

### src/server.js depends on src/app.js
- **Type**: Runtime
- **Reason**: Creates the Express app via `createApp()`

### src/server.js depends on src/store.js
- **Type**: Runtime
- **Reason**: Calls `store.seed()` at startup

### src/app.js depends on src/store.js
- **Type**: Runtime
- **Reason**: Calls store functions for all route handlers

### test/books.test.js depends on src/store.js
- **Type**: Test
- **Reason**: Tests the store functions directly (not via HTTP)

## External Dependencies

### express ^4.19.2
- **Version**: ^4.19.2 (npm production dependency)
- **Purpose**: HTTP routing, middleware (`express.json()`), and response helpers
- **License**: MIT
