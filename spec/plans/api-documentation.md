> _Existing-system context derived locally; Atlas was not consulted._

# API Documentation

## REST APIs

### GET /books
- **Method**: GET
- **Path**: `/books`
- **Purpose**: List all books in the catalogue
- **Request**: No body
- **Response**: `200 OK` — array of book objects

### GET /books/:id
- **Method**: GET
- **Path**: `/books/:id`
- **Purpose**: Get a single book by its ID
- **Request**: No body; `:id` must be a positive integer
- **Response**: `200 OK` — book object; `404` `{ error: "Book not found" }`

### POST /books
- **Method**: POST
- **Path**: `/books`
- **Purpose**: Add a new book to the catalogue
- **Request body**: `{ title: string (required), author: string (required), year?: number }`
- **Response**: `201 Created` — created book object; `400` `{ error: "title and author are required" }`

### POST /books/:id/loans
- **Method**: POST
- **Path**: `/books/:id/loans`
- **Purpose**: Borrow a book (create a loan)
- **Request body**: `{ borrower: string (required) }`
- **Response**: `201 Created` — loan object; `400` if missing borrower; `404` book not found; `409` book already on loan

### POST /loans/:id/return
- **Method**: POST
- **Path**: `/loans/:id/return`
- **Purpose**: Return a borrowed book (close a loan)
- **Request**: No body; `:id` is the loan ID
- **Response**: `200 OK` — updated loan object (with `returnedAt`); `404` loan not found or already returned

## Internal APIs (src/store.js)

### seed()
- **Purpose**: Reset all state and re-seed with 4 default books

### addBook({ title, author, year }) → book
- **Purpose**: Add a book to the store, return the new book object with an auto-assigned `id`

### listBooks() → book[]
- **Purpose**: Return all books

### getBook(id) → book | null
- **Purpose**: Return a single book by numeric ID, or null

### lend(bookId, borrower) → { loan } | { error: 'not_found' | 'unavailable' }
- **Purpose**: Create a loan; sets `book.available = false`

### giveBack(loanId) → { loan } | { error: 'not_found' }
- **Purpose**: Close a loan; sets `book.available = true`; returns error if loan is already returned

## Data Models

### Book
```
{
  id: number,
  title: string,
  author: string,
  year: number | undefined,
  available: boolean
}
```

### Loan
```
{
  id: number,
  bookId: number,
  borrower: string,
  lentAt: string (ISO 8601),
  returnedAt: string (ISO 8601) | null
}
```
