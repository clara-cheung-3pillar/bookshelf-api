> _Existing-system context derived locally; Atlas was not consulted._

# User Personas — bookshelf-api

---

## Persona: Borrower

**Name**: Sam (the borrower)
**Role**: Team member who borrows books from the shared shelf
**Goals**:
- Browse available books
- Borrow a book when needed
- Return the book and share their experience with the team
- See other borrowers' ratings before choosing a book

**Characteristics**:
- Regularly uses the bookshelf API (directly or via a front-end client)
- Has completed at least one loan cycle (borrowed and returned)
- Wants a simple, frictionless way to rate and comment on a book they read

**Relevant stories**: 1.1, 1.2

---

## Persona: Librarian / Admin

**Name**: Alex (the librarian)
**Role**: Team administrator who maintains the bookshelf catalogue
**Goals**:
- Add new books to the collection
- See how well-received books are (average ratings) to guide acquisition decisions

**Characteristics**:
- Has write access to the catalogue (POST /books)
- Uses `GET /books/:id` to check a book's current status, availability, and now its rating

**Relevant stories**: 1.1
