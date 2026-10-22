> *Existing-system context derived locally; Atlas was not consulted.*

# API Documentation

## REST APIs

### List Books
- **Method**: GET
- **Path**: `/books`
- **Purpose**: Returns the full book catalogue (available and on-loan books).
- **Request**: No body. No query parameters.
- **Response**: `200 OK` — JSON array of Book objects.

### Get Book
- **Method**: GET
- **Path**: `/books/:id`
- **Purpose**: Returns a single book by its numeric ID.
- **Request**: Path param `id` (integer).
- **Response**: `200 OK` — Book object; `404 Not Found` — `{ "error": "Book not found" }`.

### Add Book
- **Method**: POST
- **Path**: `/books`
- **Purpose**: Adds a new book to the catalogue.
- **Request**: JSON body `{ "title": string (required), "author": string (required), "year": number (optional) }`.
- **Response**: `201 Created` — Book object; `400 Bad Request` — `{ "error": "title and author are required" }`.

### Lend Book
- **Method**: POST
- **Path**: `/books/:id/loans`
- **Purpose**: Creates a new loan for an available book.
- **Request**: Path param `id` (integer); JSON body `{ "borrower": string (required) }`.
- **Response**: `201 Created` — Loan object; `400 Bad Request` — `{ "error": "borrower is required" }`; `404 Not Found` — `{ "error": "Book not found" }`; `409 Conflict` — `{ "error": "Book is already on loan" }`.

### Return Book
- **Method**: POST
- **Path**: `/loans/:id/return`
- **Purpose**: Closes an open loan and marks the book available again.
- **Request**: Path param `id` (integer). No body.
- **Response**: `200 OK` — Loan object (with `returnedAt` set); `404 Not Found` — `{ "error": "Loan not found" }`.

## Internal APIs (store.js)

### seed()
- **Purpose**: Resets all state; inserts four seed books. Used by server startup and tests.
- **Parameters**: none
- **Return**: void

### addBook({ title, author, year })
- **Purpose**: Creates and stores a new book.
- **Parameters**: `title: string`, `author: string`, `year?: number`
- **Return**: `Book` — `{ id, title, author, year, available: true }`

### listBooks()
- **Purpose**: Returns all books.
- **Return**: `Book[]`

### getBook(id)
- **Purpose**: Returns a single book by ID, or null.
- **Return**: `Book | null`

### lend(bookId, borrower)
- **Purpose**: Creates a loan; marks the book unavailable.
- **Parameters**: `bookId: number`, `borrower: string`
- **Return**: `{ loan: Loan }` on success; `{ error: 'not_found' }` or `{ error: 'unavailable' }`

### giveBack(loanId)
- **Purpose**: Closes a loan; marks the book available.
- **Parameters**: `loanId: number`
- **Return**: `{ loan: Loan }` on success; `{ error: 'not_found' }` if the loan is missing or already returned.

## Data Models

### Book
| Field | Type | Notes |
|---|---|---|
| `id` | integer | Auto-increment, assigned by store |
| `title` | string | Required |
| `author` | string | Required |
| `year` | number | Optional |
| `available` | boolean | `true` = no open loan |

### Loan
| Field | Type | Notes |
|---|---|---|
| `id` | integer | Auto-increment, assigned by store |
| `bookId` | integer | FK → Book.id |
| `borrower` | string | Free-text name |
| `lentAt` | ISO 8601 string | Set at loan creation |
| `returnedAt` | ISO 8601 string or null | null while loan is open |
