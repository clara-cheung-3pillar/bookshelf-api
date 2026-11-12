# Requirements Clarification Questions — GET /books/oldest

Cycle: books-oldest · AIRE v1.0

The request is clear on the happy path and the empty case. These three gaps each change what the
endpoint returns, so they need a decision before `requirements.md` is written. Put your letter after
each `[Answer]:` tag (or reply in chat, e.g. `1A 2A 3A`).

Background from the code:
- The seeded store holds two books from 1999 (id 2 "The Pragmatic Programmer", id 3 "Refactoring").
- `POST /books` makes `year` optional and does not check its type, so a book can have no year, or a
  year sent as a string such as `"1999"`.
- Every existing error in the API has the shape `{ "error": "<message>" }`.

Extension opt-ins (Resiliency Baseline, Property-Based Testing) were decided last cycle (both No) and
are reused rather than asked again. Say so if you want either enabled for this change.

## Question 1
Two or more books share the earliest year. Which one does the endpoint return?

A) The one added first (lowest id), so the result is always the same — with the seed data, "The Pragmatic Programmer" (id 2) (Recommended)

B) All of the tied books, as a JSON array (the response becomes a list instead of a single book)

C) Any one of them; the order is not guaranteed

X) Other (please describe after [Answer]: tag below)

[Answer]: A — via Helix band Approve (recommended option)

## Question 2
How should books with no usable year (missing, or not a whole number) be treated?

A) Ignore them when choosing the oldest; if books exist but none has a usable year, return 404 like the empty case (Recommended)

B) Ignore them when choosing the oldest; if none has a usable year, return 404 with a different message ("No books with a publication year")

C) Count a missing year as the oldest possible, so such a book is returned first

X) Other (please describe after [Answer]: tag below)


[Answer]: A — via Helix band Approve (recommended option)

## Question 3
What should the 404 error body say?

A) `{ "error": "No books found" }`, the same shape as the API's other errors (Recommended)

B) `{ "error": "No books available" }`

X) Other (please describe after [Answer]: tag below)

[Answer]: A — via Helix band Approve (recommended option)
