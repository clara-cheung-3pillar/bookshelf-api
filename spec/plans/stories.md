# User Stories

**Parent Epic**: loan-due-date-overdue-block (LOCAL)
**Epic Branch**: epic/loan-due-date-overdue-block
**Generated**: 2026-10-22T05:09:15Z

*Existing-system context derived locally; Atlas was not consulted.*

---

## Story 1.1 — Loan Due Date

**As a** Library Member,
**I want** each book loan to carry a due date set to 14 calendar days after lending,
**So that** I know when the book must be returned and the system can identify overdue loans.

**Covers**: REQ-F-01, REQ-F-05

**Persona**: Library Member (Alex)

**Acceptance Criteria**:

- **AC-1**: When `POST /books/:id/loans` succeeds, the Loan object in the `201` response includes a `dueAt` field containing an ISO 8601 timestamp equal to `lentAt + 14 days`.
- **AC-2**: The `dueAt` value is stored persistently in the in-memory Loan record (so it is available to subsequent reads and the overdue endpoint).
- **AC-3**: When `POST /loans/:id/return` succeeds, the Loan object in the `200` response also includes `dueAt` (unchanged from when the loan was created).
- **AC-4**: All existing fields on the Loan object (`id`, `bookId`, `borrower`, `lentAt`, `returnedAt`) remain present and unchanged; `dueAt` is strictly additive.
- **AC-5**: The `store.lend()` function accepts an optional `now` timestamp parameter (defaults to `Date.now()`) so that tests can inject a specific creation time and verify the 14-day arithmetic without relying on wall-clock time.

**Notes**: `dueAt` = `new Date(lentAt).getTime() + 14 * 24 * 60 * 60 * 1000` expressed as an ISO 8601 string.

---

## Story 1.2 — Overdue Loan Listing

**As a** Librarian,
**I want** a `GET /loans/overdue` endpoint that lists all open loans past their due date, including the borrower's name and how many days late they are,
**So that** I can identify and follow up on unreturned books.

**Covers**: REQ-F-02, REQ-NF-04

**Persona**: Librarian (Morgan)

**Acceptance Criteria**:

- **AC-1**: `GET /loans/overdue` responds with `200 OK` and a JSON array.
- **AC-2**: Each element in the array includes all standard Loan fields (`id`, `bookId`, `borrower`, `lentAt`, `dueAt`, `returnedAt`) plus an integer `daysLate` field computed as `Math.floor((now - dueAt) / 86_400_000)`.
- **AC-3**: Only open loans (`returnedAt === null`) whose `dueAt` is strictly in the past relative to the server clock at request time are included.
- **AC-4**: The endpoint returns an empty array (`[]`) when no loans are currently overdue.
- **AC-5**: A loan that has been returned (even if it was returned late) does NOT appear in the list.

**Notes**: `daysLate` minimum is 0 (by definition a loan in this list is at least 0 days late, i.e. just passed midnight); floor rounding per REQ-NF-01.

---

## Story 1.3 — Borrower Block on Overdue Loan

**As a** Librarian,
**I want** the API to reject a borrow attempt from any borrower who currently has an open overdue loan,
**So that** borrowers are incentivised to return books on time and cannot accumulate multiple long-overdue items.

**Covers**: REQ-F-03, REQ-F-04

**Persona**: Librarian (Morgan), Library Member (Alex)

**Acceptance Criteria**:

- **AC-1**: When `POST /books/:id/loans` is called with a `borrower` who has at least one open loan (`returnedAt === null`) whose `dueAt` is in the past, the response is `403 Forbidden` with body `{ "error": "borrower has an overdue loan" }`.
- **AC-2**: The overdue check uses exact string equality on the `borrower` field; borrowers with different names are unaffected.
- **AC-3**: A borrower with no open loans, or only open loans that are not yet past `dueAt`, is not blocked and can borrow normally.
- **AC-4**: After an overdue loan is returned via `POST /loans/:id/return`, the formerly blocked borrower can immediately borrow again (the check looks at open loans only; a closed loan never triggers the block).
- **AC-5**: The 403 block fires BEFORE the book-unavailability (409) and book-not-found (404) checks — a borrower with an overdue loan receives 403 regardless of the target book's state.

**Notes**: AC-5 ordering ensures the borrower block is enforced consistently; the existing 404/409 error codes are unchanged for non-blocked borrowers.

---

## Requirements Coverage Matrix

| REQ-ID | Description | Covered By |
|---|---|---|
| REQ-F-01 | dueAt = lentAt + 14 days; stored; returned in all loan responses | Story 1.1 AC-1, AC-2, AC-3 |
| REQ-F-02 | GET /loans/overdue — open overdue loans with borrower + daysLate | Story 1.2 AC-1, AC-2, AC-3, AC-4, AC-5 |
| REQ-F-03 | POST /books/:id/loans blocked with 403 for overdue borrowers | Story 1.3 AC-1, AC-2, AC-3 |
| REQ-F-04 | Block cleared on return | Story 1.3 AC-4 |
| REQ-F-05 | Backward compat — dueAt additive; no existing fields changed | Story 1.1 AC-4 |
| REQ-NF-01 | In-process Date arithmetic | Story 1.1 AC-5 (injectable now) |
| REQ-NF-02 | Single clock source per request | Story 1.2 AC-3 |
| REQ-NF-03 | Testable with injected timestamps | Story 1.1 AC-5 |
| REQ-NF-04 | GET /loans/overdue returns JSON array | Story 1.2 AC-1, AC-4 |

**Coverage check**: All 9 REQ-IDs have at least one covering AC. Coverage is complete.
