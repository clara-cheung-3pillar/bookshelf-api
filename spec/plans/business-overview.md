> _Existing-system context derived locally; Atlas was not consulted._

# Business Overview

## Business Context Diagram

```mermaid
graph LR
    Borrower["Borrower / Team Member"]
    Admin["Librarian / Admin"]
    API["Bookshelf API"]
    Store[("In-Memory Store")]

    Borrower -->|"Browse catalogue"| API
    Borrower -->|"Borrow a book"| API
    Borrower -->|"Return a book"| API
    Admin -->|"Add new books"| API
    API --> Store
```

## Business Description

- **Business Description**: A small shared-bookshelf service for a team. It lets any team member browse available books, borrow a copy, and return it when done. Librarians/admins can add new books to the catalogue.

- **Business Transactions**:
  | # | Transaction | Description |
  |---|---|---|
  | BT-01 | Browse catalogue | Any user lists all books in the shared shelf |
  | BT-02 | Get book detail | Retrieve a single book's metadata by ID |
  | BT-03 | Add book | Librarian adds a new title to the catalogue |
  | BT-04 | Borrow book | Borrower takes a book on loan; book becomes unavailable |
  | BT-05 | Return book | Borrower returns a book; book becomes available again |

- **Business Dictionary**:
  | Term | Meaning |
  |---|---|
  | Book | A physical or digital title in the team's collection |
  | Loan | An active or historical borrowing record linking a book to a borrower |
  | Borrower | The team member who has borrowed a book |
  | Available | A book with no active loan; can be borrowed |
  | Return | The act of ending a loan and making the book available again |

## Component Level Business Descriptions

### bookshelf-api (src/)
- **Purpose**: The API layer that exposes all business transactions over HTTP
- **Responsibilities**: Route requests, validate inputs, delegate to the store, return appropriate HTTP responses
