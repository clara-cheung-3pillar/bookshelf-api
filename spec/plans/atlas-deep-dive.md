> *Existing-system context derived locally; Atlas was not consulted.*

# System Architecture

## System Overview

Bookshelf API is a single-process, single-package Node.js REST API built with Express 4. It maintains all state in process memory (no database). The application exposes five HTTP endpoints covering book catalogue CRUD (read-heavy) and a loan lifecycle (lend / return). There is no authentication layer; all endpoints are publicly accessible.

## Architecture Diagram

```mermaid
graph TD
    Client["HTTP Client"] -->|REST| App["Express App\nsrc/app.js"]
    App -->|calls| Store["In-Memory Store\nsrc/store.js"]
    Store -->|Map<id, Book>| Books["books Map"]
    Store -->|Map<id, Loan>| Loans["loans Map"]
    Server["Entry Point\nsrc/server.js"] -->|createApp + seed| App
```

## Component Descriptions

### `src/server.js` — Entry Point
- **Purpose**: Bootstraps the application; seeds the in-memory store with four sample books; starts the HTTP server.
- **Responsibilities**: Reads `PORT` from the environment (default 3000), calls `store.seed()`, calls `createApp().listen()`.
- **Dependencies**: `./app`, `./store`
- **Type**: Application

### `src/app.js` — Route Layer
- **Purpose**: Defines all HTTP routes and maps them to store operations.
- **Responsibilities**: Input validation (presence of required fields), HTTP status code selection, error serialisation.
- **Dependencies**: `express`, `./store`
- **Type**: Application

### `src/store.js` — Data Layer
- **Purpose**: Manages all mutable state for books and loans in process memory.
- **Responsibilities**: Auto-incrementing IDs; availability flag enforcement; loan open/close lifecycle.
- **Dependencies**: none
- **Type**: Application

## Data Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant A as app.js
    participant S as store.js

    C->>A: POST /books/:id/loans { borrower }
    A->>S: lend(bookId, borrower)
    S-->>A: { loan } or { error }
    A-->>C: 201 { loan } or 404/409

    C->>A: POST /loans/:id/return
    A->>S: giveBack(loanId)
    S-->>A: { loan } or { error }
    A-->>C: 200 { loan } or 404
```

## Integration Points
- **External APIs**: None
- **Databases**: None (in-memory Maps)
- **Third-party Services**: None

## Infrastructure Components
- **CDK Stacks**: None
- **Deployment Model**: Single Node.js process; `node src/server.js`
- **Networking**: Listens on `PORT` env variable (default 3000); no TLS, no proxy config
