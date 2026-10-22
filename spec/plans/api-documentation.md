> **Existing-system context derived locally; Atlas was not consulted.**

# API Documentation

## REST APIs

### GET /books
- **Method**: GET
- **Path**: `/books`
- **Purpose**: List all books in the catalogue
- **Request**: no body, no query parameters
- **Response**: `200 OK` — JSON array of book objects
  ```json
  [{ "id": 1, "title": "...", "author": "...", "year": 2017, "available": true }]
  ```

### GET /books/:id
- **Method**: GET
- **Path**: `/books/:id`
- **Purpose**: Fetch a single book by numeric ID
- **Request**: `:id` path parameter (integer)
- **Response**:
  - `200 OK` — single book object
  - `404 Not Found` — `{ "error": "Book not found" }`

### POST /books
- **Method**: POST
- **Path**: `/books`
- **Purpose**: Add a new book to the catalogue
- **Request**: JSON body `{ "title": string (required), "author": string (required), "year": number (optional) }`
- **Response**:
  - `201 Created` — the newly created book object
  - `400 Bad Request` — `{ "error": "title and author are required" }`

### POST /books/:id/loans
- **Method**: POST
- **Path**: `/books/:id/loans`
- **Purpose**: Lend a book to a borrower
- **Request**: `:id` path parameter (book ID); JSON body `{ "borrower": string (required) }`
- **Response**:
  - `201 Created` — the loan object `{ "id": 1, "bookId": 1, "borrower": "sam", "lentAt": "...", "returnedAt": null }`
  - `400 Bad Request` — `{ "error": "borrower is required" }`
  - `404 Not Found` — `{ "error": "Book not found" }`
  - `409 Conflict` — `{ "error": "Book is already on loan" }`

### POST /loans/:id/return
- **Method**: POST
- **Path**: `/loans/:id/return`
- **Purpose**: Return a borrowed book (close the loan)
- **Request**: `:id` path parameter (loan ID); no body
- **Response**:
  - `200 OK` — the updated loan object (with `returnedAt` set)
  - `404 Not Found` — `{ "error": "Loan not found" }`

## Internal APIs (store.js)

### seed()
- **Purpose**: Reset all Maps and counters to the 4-book initial dataset; called at server startup and in `beforeEach` during tests

### addBook({ title, author, year })
- **Returns**: `{ id, title, author, year, available: true }`

### listBooks()
- **Returns**: array of all book objects

### getBook(id)
- **Returns**: book object or `null`

### lend(bookId, borrower)
- **Returns**: `{ loan }` on success; `{ error: 'not_found' }` or `{ error: 'unavailable' }`

### giveBack(loanId)
- **Returns**: `{ loan }` on success; `{ error: 'not_found' }`

## Data Models

### Book
- **Fields**: `id` (integer, auto-increment), `title` (string), `author` (string), `year` (number, optional), `available` (boolean)

### Loan
- **Fields**: `id` (integer, auto-increment), `bookId` (integer FK → Book), `borrower` (string), `lentAt` (ISO string), `returnedAt` (ISO string or `null`)
