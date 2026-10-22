> **Existing-system context derived locally; Atlas was not consulted.**

# API Documentation

## REST APIs

### GET /books
- **Method**: GET
- **Path**: `/books`
- **Purpose**: Return the full book catalogue. When the optional `?q` parameter is supplied, filter to books whose `title` or `author` contains `q` (case-insensitive substring match). **This filter is part of the current draft implementation.**
- **Query parameters**: `q` (optional string) — search term; matched case-insensitively against title and author; if `q` is exactly a 4-digit number it is also matched against the book's year
- **Request**: no body
- **Response**: `200 OK` — JSON array of Book objects (may be empty)
- **Example (no filter)**: `GET /books` → `[{id:1, title:"Designing Data-Intensive Applications", ...}, ...]`
- **Example (filtered by text)**: `GET /books?q=martin` → books whose title or author contains "martin"
- **Example (filtered by year)**: `GET /books?q=1999` → books published in 1999

### GET /books/:id
- **Method**: GET
- **Path**: `/books/:id`
- **Purpose**: Retrieve a single book by numeric ID
- **Path parameters**: `id` (integer)
- **Request**: no body
- **Response**: `200 OK` — Book object; `404` — `{error: "Book not found"}`

### POST /books
- **Method**: POST
- **Path**: `/books`
- **Purpose**: Add a new book to the catalogue
- **Request**: JSON body `{ title: string (required), author: string (required), year?: number }`
- **Response**: `201 Created` — Book object; `400` — `{error: "title and author are required"}`

### POST /books/:id/loans
- **Method**: POST
- **Path**: `/books/:id/loans`
- **Purpose**: Lend a book to a named borrower; marks it unavailable
- **Path parameters**: `id` (integer)
- **Request**: JSON body `{ borrower: string (required) }`
- **Response**: `201 Created` — Loan object; `400` — `{error: "borrower is required"}`; `404` — book not found; `409` — book already on loan

### POST /loans/:id/return
- **Method**: POST
- **Path**: `/loans/:id/return`
- **Purpose**: Mark a loan as returned; restores book availability
- **Path parameters**: `id` (integer)
- **Request**: no body
- **Response**: `200 OK` — Loan object (with `returnedAt` set); `404` — loan not found or already returned

## Internal APIs (store.js exports)

### seed()
- **Purpose**: Reset all in-memory state and load 4 fixture books. Used on startup and in tests.
- **Returns**: void

### addBook({ title, author, year })
- **Purpose**: Insert a new book with a generated id and `available: true`.
- **Returns**: Book object

### listBooks()
- **Purpose**: Return all books as an array.
- **Returns**: `Book[]`

### searchBooks(q)
- **Purpose**: Return books whose `title` or `author` contains `q` (case-insensitive); additionally, if `q` is exactly a 4-digit string, also match books whose `year` equals that number. **Draft — part of the current implementation.**
- **Parameters**: `q` (string)
- **Returns**: `Book[]`

### getBook(id)
- **Purpose**: Look up a book by numeric id.
- **Returns**: Book object or `null`

### lend(bookId, borrower)
- **Purpose**: Create a loan; marks the book unavailable.
- **Returns**: `{ loan: Loan }` on success; `{ error: "not_found" }` or `{ error: "unavailable" }`

### giveBack(loanId)
- **Purpose**: Close a loan; restores the book's availability.
- **Returns**: `{ loan: Loan }` on success; `{ error: "not_found" }`

## Data Models

### Book
```
{
  id:        number   (auto-increment, 1-based)
  title:     string
  author:    string
  year:      number | undefined
  available: boolean  (true = on the shelf, false = on loan)
}
```

### Loan
```
{
  id:          number   (auto-increment, 1-based)
  bookId:      number
  borrower:    string
  lentAt:      string   (ISO 8601)
  returnedAt:  string | null
}
```
