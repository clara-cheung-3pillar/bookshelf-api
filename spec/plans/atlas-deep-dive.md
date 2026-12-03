> **Existing-system context derived locally; Atlas was not consulted.**

# System Architecture — bookshelf-api

## System Overview

bookshelf-api is a minimal Node.js / Express REST API (single-process, in-memory) for managing a
team's shared bookshelf. It exposes five endpoints covering books and loans. There is no database,
no authentication, and no external integrations — the in-memory store is seeded at startup.

## Architecture Diagram

```mermaid
graph TD
    subgraph Process["Node.js process"]
        Server["server.js\nHTTP server\n(Express, port 3000)"]
        App["app.js\nRoute definitions\n(5 routes)"]
        Store["store.js\nIn-memory store\n(Map: books, Map: loans)"]
    end

    Client["HTTP Client"] -->|TCP/HTTP| Server
    Server --> App
    App --> Store
```

## Component Descriptions

### server.js
- **Purpose**: Entry point — seeds the store and starts the HTTP listener
- **Responsibilities**: Call `store.seed()`, instantiate the Express app via `createApp()`, bind to `PORT` (default 3000)
- **Dependencies**: `app.js`, `store.js`
- **Type**: Application entry point

### app.js
- **Purpose**: Define and wire all HTTP routes
- **Responsibilities**: Mount `express.json()` middleware; implement `GET /books`, `GET /books/:id`, `POST /books`, `POST /books/:id/loans`, `POST /loans/:id/return`; return appropriate HTTP status codes and JSON bodies
- **Dependencies**: `store.js`
- **Type**: Application — routing layer

### store.js
- **Purpose**: In-memory data store and business logic
- **Responsibilities**: Maintain `books` and `loans` Maps; mint auto-increment IDs; implement `seed`, `addBook`, `listBooks`, `getBook`, `lend`, `giveBack`; enforce business rules (book must exist, book must be available to lend, loan must exist and be open to return)
- **Dependencies**: none
- **Type**: Application — data / domain layer

## Data Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.js
    participant S as store.js

    C->>A: POST /books/:id/loans {borrower}
    A->>S: lend(bookId, borrower)
    S-->>A: {loan} or {error}
    A-->>C: 201 {loan} or 404/409

    C->>A: POST /loans/:id/return
    A->>S: giveBack(loanId)
    S-->>A: {loan} or {error}
    A-->>C: 200 {loan} or 404
```

## Integration Points

- **External APIs**: none
- **Databases**: none (in-memory Maps)
- **Third-party Services**: none

## Infrastructure Components

- **CDK Stacks**: none
- **Deployment Model**: single Node.js process, run with `npm start`; no container or cloud config present
- **Networking**: listens on `process.env.PORT` (default 3000); no TLS, no reverse proxy config
