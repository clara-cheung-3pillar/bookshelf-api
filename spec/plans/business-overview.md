> **Existing-system context derived locally; Atlas was not consulted.**

# Business Overview

## Business Context Diagram

```mermaid
graph TD
    Client["HTTP Client (browser / API consumer)"]
    API["bookshelf-api\n(Express REST API)"]
    Store["In-memory Store\n(books + loans)"]

    Client -->|"REST: GET/POST /books\nPOST /books/:id/loans\nPOST /loans/:id/return"| API
    API --> Store
```

## Business Description

- **Business Description**: bookshelf-api is a small shared-bookshelf service for a team. It tracks books, who has borrowed each one, and when they are returned. The system's data lives entirely in memory and resets on restart, making it suitable for demos and low-stakes internal use.
- **Business Transactions**:
  - **List books** — retrieve the full catalogue of books available on the shelf
  - **Search books** (draft) — filter the catalogue by title, author, or year via `?q=`; text matching is case-insensitive; a 4-digit `q` also matches by year
  - **Add book** — register a new book on the shelf with title, author, and optional year
  - **Get book** — look up a single book by its ID
  - **Lend book** — record that a borrower has taken a book off the shelf
  - **Return loan** — record that a loan has been returned; makes the book available again
- **Business Dictionary**:
  - *Book* — a catalogue entry with id, title, author, year, and availability flag
  - *Loan* — a record linking a book to a borrower, with lentAt and returnedAt timestamps
  - *Borrower* — a free-text name identifying who holds a lent book
  - *Available* — a book whose `available` flag is `true`; it can be lent

## Component Level Business Descriptions

### bookshelf-api (monolith)
- **Purpose**: Exposes a REST API over HTTP for all bookshelf operations.
- **Responsibilities**: Route HTTP requests; validate inputs; delegate reads and writes to the in-memory store; return JSON responses with appropriate status codes.
