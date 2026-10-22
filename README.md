# bookshelf-api

A small REST API for a team's shared bookshelf: books, who has borrowed them, and when they come back.

## Run

```bash
npm install
npm start        # http://localhost:3000
npm test
```

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/books` | List every book; add `?q=<term>` to search — matches title, author, or year (4-digit number); matching is case-insensitive |
| GET | `/books/:id` | One book |
| POST | `/books` | Add a book (`title`, `author`, optional `year`) |
| POST | `/books/:id/loans` | Lend a book to a `borrower` |
| POST | `/loans/:id/return` | Return a loan |

Data lives in memory and resets on restart.
