> **Existing-system context derived locally; Atlas was not consulted.**

# System Architecture — bookshelf-api

## System Overview

bookshelf-api is a minimal Node.js/Express REST API. It implements a shared team bookshelf: a catalogue of books, a lending system that marks books as unavailable when borrowed, and a return flow that restores availability. All state is held in a single in-memory module (`store.js`); there is no database and no persistence across restarts.

## Architecture Diagram

```mermaid
graph TD
    subgraph HTTP["HTTP Layer"]
        Router["Express Router\n(src/app.js)"]
    end
    subgraph App["Application Layer"]
        Store["In-memory Store\n(src/store.js)\nMaps: books, loans\nCounters: nextBookId, nextLoanId"]
    end
    subgraph Entry["Entry Point"]
        Server["HTTP Server\n(src/server.js)\nPORT env var (default 3000)"]
    end

    Server --> Router
    Router --> Store
```

## Component Descriptions

### src/server.js — Entry Point
- **Purpose**: Bootstraps the application. Seeds the in-memory store with 4 fixture books, then calls `createApp().listen(port)`.
- **Responsibilities**: Process startup, port binding, initial data seed.
- **Dependencies**: `./app`, `./store`
- **Type**: Application entry point

### src/app.js — Express Router
- **Purpose**: Defines and exports `createApp()`, which builds and returns the configured Express application.
- **Responsibilities**: Registers all five route handlers; performs HTTP-level input validation (missing required fields, 404 lookups); delegates all business logic to `./store`.
- **Dependencies**: `express`, `./store`
- **Type**: Application — HTTP routing

### src/store.js — In-memory Data Store
- **Purpose**: Owns all runtime state: two `Map` instances (`books`, `loans`) and two auto-increment counters.
- **Responsibilities**: CRUD operations on books; lending and return lifecycle; seed function for test/startup reset.
- **Dependencies**: none (pure JS)
- **Type**: Application — data layer

## Data Flow

```mermaid
sequenceDiagram
    participant C as HTTP Client
    participant R as Router (app.js)
    participant S as Store (store.js)

    C->>R: GET /books[?q=term]
    R->>S: listBooks() or searchBooks(q)
    note over S: searchBooks: title/author case-insensitive;<br/>4-digit q also matches year
    S-->>R: Book[]
    R-->>C: 200 JSON array

    C->>R: POST /books {title, author, year}
    R->>S: addBook({title, author, year})
    S-->>R: Book
    R-->>C: 201 JSON book

    C->>R: POST /books/:id/loans {borrower}
    R->>S: lend(id, borrower)
    S-->>R: {loan} | {error}
    R-->>C: 201 loan | 404 | 409

    C->>R: POST /loans/:id/return
    R->>S: giveBack(id)
    S-->>R: {loan} | {error}
    R-->>C: 200 loan | 404
```

## Integration Points
- **External APIs**: none
- **Databases**: none (in-memory `Map` only)
- **Third-party Services**: none

## Infrastructure Components
- **CDK / Terraform / CloudFormation**: none
- **Deployment Model**: standalone Node.js process; PORT configurable via environment variable (default 3000)
- **Networking**: single HTTP listener; no TLS, no auth
