> _Existing-system context derived locally; Atlas was not consulted._

# System Architecture — bookshelf-api

## System Overview

`bookshelf-api` is a minimal Node.js/Express REST API that manages a team's shared book collection. It supports browsing the book catalogue, lending books to borrowers, and returning them. All state is held in an in-memory JavaScript `Map` (no database); on restart the store is re-seeded with four hard-coded titles.

## Architecture Diagram

```mermaid
graph TD
    Client["HTTP Client"]
    App["Express App (src/app.js)"]
    Store["In-Memory Store (src/store.js)"]
    Server["HTTP Server (src/server.js)"]

    Client -->|"HTTP"| Server
    Server --> App
    App -->|"store.listBooks / getBook / addBook"| Store
    App -->|"store.lend / giveBack"| Store
```

## Component Descriptions

### src/server.js
- **Purpose**: Entry point — seeds the in-memory store and binds Express to a port
- **Responsibilities**: Seed data, listen on `PORT` env var (default 3000)
- **Dependencies**: `src/app.js`, `src/store.js`
- **Type**: Application bootstrap

### src/app.js
- **Purpose**: Defines all HTTP routes and request/response handling
- **Responsibilities**: Input validation, route dispatch, error responses
- **Dependencies**: `express`, `src/store.js`
- **Type**: Application — route layer

### src/store.js
- **Purpose**: In-memory persistence layer and business-logic for books and loans
- **Responsibilities**: CRUD on books, lend/return lifecycle for loans
- **Dependencies**: none (pure JS)
- **Type**: Application — data/logic layer

## Data Flow

```mermaid
sequenceDiagram
    participant Client
    participant App as Express App
    participant Store

    Note over Client,Store: Borrow flow
    Client->>App: POST /books/:id/loans { borrower }
    App->>Store: lend(bookId, borrower)
    Store-->>App: { loan } | { error }
    App-->>Client: 201 loan | 404 | 409

    Note over Client,Store: Return flow
    Client->>App: POST /loans/:id/return
    App->>Store: giveBack(loanId)
    Store-->>App: { loan } | { error }
    App-->>Client: 200 loan | 404
```

## Integration Points

- **External APIs**: None
- **Databases**: None — in-memory `Map` (books, loans)
- **Third-party Services**: None
- **Authentication / Authorization**: None (open API)

## Infrastructure Components

- **Deployment Model**: Single Node.js process; no containers, no cloud infrastructure defined
- **Networking**: Listens on `process.env.PORT` (default 3000)
- **CDK / Terraform / CloudFormation**: None

## Current Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | /books | List all books |
| GET | /books/:id | Get a single book |
| POST | /books | Add a new book |
| POST | /books/:id/loans | Borrow a book |
| POST | /loans/:id/return | Return a borrowed book |
