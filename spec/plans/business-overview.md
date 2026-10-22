> *Existing-system context derived locally; Atlas was not consulted.*

# Business Overview

## Business Context Diagram

```mermaid
graph TD
    U["Library Member (Borrower)"] -->|Browse / Borrow / Return| API["Bookshelf API"]
    A["Administrator"] -->|Add books| API
    API -->|Manages| B["Book Catalogue"]
    API -->|Manages| L["Loan Records"]
```

## Business Description

- **Business Description**: The Bookshelf API is a shared team bookshelf management system. It allows team members to catalogue physical books, lend them to borrowers, and return them. The system enforces single-borrower access per book at a time and keeps a complete loan history.
- **Business Transactions**:
  1. **List Books** — retrieve the full catalogue of available and on-loan books.
  2. **Get Book** — retrieve the details of a single book by its ID.
  3. **Add Book** — add a new book to the catalogue with title, author, and optional publication year.
  4. **Lend Book** — create a loan record for an available book and mark it unavailable.
  5. **Return Book** — close an open loan and mark the book available again.
- **Business Dictionary**:
  - **Book** — a physical item in the catalogue; has an `available` flag indicating whether it can currently be borrowed.
  - **Loan** — a record linking a book to a borrower for a period of time; open while `returnedAt` is null.
  - **Borrower** — a named person who takes a book on loan; identified by a free-text string.
  - **Available** — a book flag; `true` means no open loan exists for it.

## Component Level Business Descriptions

### Bookshelf API (`src/`)
- **Purpose**: Exposes HTTP endpoints for catalogue management and loan lifecycle operations.
- **Responsibilities**: Route handling, input validation, and delegating all state mutations to the in-memory store.

### In-Memory Store (`src/store.js`)
- **Purpose**: Provides the data layer — books and loans — for the current process lifetime.
- **Responsibilities**: Storing and retrieving books and loans; enforcing the single-borrower constraint; marking availability.
