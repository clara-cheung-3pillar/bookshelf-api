# Personas — GET /books Pagination and Sorting

> Built with AIRE v1

---

## Persona: API Consumer / Frontend Developer

**Description**: A developer building a client application (web, mobile, or CLI) against bookshelf-api who needs to display books in a paginated, sortable list.

**Goals**: Retrieve a predictable page of books in a specific order without fetching the entire catalogue on every request.

**Pain point (current)**: GET /books returns all books as a flat array — no total count, no way to paginate or sort server-side.
