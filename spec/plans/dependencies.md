> **Existing-system context derived locally; Atlas was not consulted.**

# Dependencies

## Internal Dependencies

```mermaid
graph LR
    server["src/server.js"] --> app["src/app.js"]
    server --> store["src/store.js"]
    app --> store
    test["test/books.test.js"] --> store
```

### src/server.js depends on src/app.js
- **Type**: Runtime
- **Reason**: Creates the Express application via `createApp()`

### src/server.js depends on src/store.js
- **Type**: Runtime
- **Reason**: Calls `store.seed()` at startup

### src/app.js depends on src/store.js
- **Type**: Runtime
- **Reason**: All route handlers delegate reads/writes to the store

### test/books.test.js depends on src/store.js
- **Type**: Test
- **Reason**: Unit tests exercise the store layer directly

## External Dependencies

### express
- **Version**: ^4.19.2
- **Purpose**: HTTP server and routing framework
- **License**: MIT
