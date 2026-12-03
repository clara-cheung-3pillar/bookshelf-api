> **Existing-system context derived locally; Atlas was not consulted.**

# Business Overview

## Business Context Diagram

```mermaid
graph TD
    Client["HTTP Client\n(browser / curl / frontend)"]
    API["bookshelf-api\n(Express REST API)"]
    Store["In-Memory Store\n(books + loans)"]

    Client -->|REST requests| API
    API -->|read/write| Store
```

## Business Description

- **Business Description**: bookshelf-api is a lightweight REST API that lets a team manage a shared
  physical bookshelf. Members can browse the catalogue, borrow books, and return them. The service
  is intentionally simple — a demo/prototype that can later be backed by a real database.

- **Business Transactions**:
  | # | Transaction | Description |
  |---|---|---|
  | BT-1 | Browse catalogue | List all books currently in the catalogue |
  | BT-2 | Look up a book | Fetch a single book by its ID |
  | BT-3 | Add a book | Register a new book in the catalogue |
  | BT-4 | Lend a book | Record a loan — mark the book unavailable and create a loan record |
  | BT-5 | Return a book | Close a loan — mark the book available again |

- **Business Dictionary**:
  | Term | Meaning |
  |---|---|
  | Book | A physical or digital title in the shared catalogue; has a title, author, year, and availability flag |
  | Loan | A record that a named borrower currently holds a book; has lent-at and returned-at timestamps |
  | Available | A book not currently out on loan |
  | Borrower | The team member holding the book on loan |

## Component Level Business Descriptions

### bookshelf-api (src/)
- **Purpose**: Expose the shared bookshelf as a REST API
- **Responsibilities**: Route HTTP requests, validate inputs, delegate to the in-memory store, return JSON responses
