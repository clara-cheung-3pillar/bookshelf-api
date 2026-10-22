# Requirements

## Intent Analysis

- **User Request**: Give loans a due date 14 days after lending, add `GET /loans/overdue` listing overdue loans with the borrower and days late, and block a borrower with an overdue loan from borrowing again.
- **Request Type**: New Feature (enhancement to existing bookshelf-api)
- **Scope Estimate**: Single Component (changes to `src/store.js` and `src/app.js`; new endpoint; new Loan field)
- **Complexity Estimate**: Simple — clear implementation path, well-understood domain, no integration with external systems

---

## Functional Requirements

### REQ-F-01 — Loan Due Date Assignment
Every new loan created via `POST /books/:id/loans` MUST be assigned a due date of exactly **14 calendar days** after the loan's `lentAt` timestamp. The due date MUST be stored in the Loan record as a field named `dueAt` (ISO 8601 string) and returned in all Loan JSON responses.

### REQ-F-02 — Overdue Loan Listing
The API MUST expose a new endpoint `GET /loans/overdue` that returns a list of all **currently open** loans (i.e. `returnedAt` is null) whose `dueAt` timestamp is in the past relative to the current server time.

Each item in the response MUST include:
- All standard Loan fields (including `dueAt`)
- `borrower` — the borrower's name
- `daysLate` — the number of **whole days** elapsed since `dueAt`, computed as `Math.floor((now - dueAt) / 86_400_000)`, minimum 0

### REQ-F-03 — Borrower Block on Overdue Loan
The `POST /books/:id/loans` endpoint MUST reject a borrow attempt when the requesting `borrower` (matched by exact string equality) currently has **any open loan** whose `dueAt` is in the past. The response MUST be `403 Forbidden` with a JSON body `{ "error": "borrower has an overdue loan" }`.

### REQ-F-04 — Block Cleared on Return
When an overdue loan is closed via `POST /loans/:id/return`, the borrower's block is automatically cleared because they no longer have an open overdue loan. No additional action is required.

### REQ-F-05 — Backward Compatibility of Loan Schema
Adding `dueAt` to the Loan schema MUST NOT break existing endpoints. All existing response contracts for `POST /books/:id/loans` and `POST /loans/:id/return` remain valid; `dueAt` is an additive field.

---

## Non-Functional Requirements

### REQ-NF-01 — In-Process Calculation
Due date and days-late calculations MUST be performed in process memory using JavaScript `Date` arithmetic. No external time service or persistence layer is added.

### REQ-NF-02 — Consistency
All time comparisons (is a loan overdue? how many days late?) MUST use the same clock source (`new Date()` / `Date.now()`) within a single request cycle to avoid drift.

### REQ-NF-03 — Testability
The `lend()` store function and `GET /loans/overdue` handler MUST be testable with injected or mocked timestamps, so that test cases can simulate future dates without relying on wall-clock time.

### REQ-NF-04 — Response Shape for GET /loans/overdue
The endpoint MUST return a JSON array (empty array when no loans are overdue). Each element conforms to the Loan schema extended with `daysLate: integer`.

---

## User Scenarios

| Scenario | Expected Behaviour |
|---|---|
| Lend book → inspect loan | `dueAt` is present in the response, 14 days after `lentAt` |
| Borrow attempt by borrower with no overdue loans | Proceeds normally (existing behaviour) |
| Borrow attempt by borrower with 1+ open overdue loans | Rejected with `403 { "error": "borrower has an overdue loan" }` |
| `GET /loans/overdue` when no loans are overdue | Returns `[]` |
| `GET /loans/overdue` with 2 open overdue loans | Returns array of 2 items with `daysLate` computed |
| Borrower returns an overdue book | `returnedAt` is set; loan closes; borrower is no longer blocked |
| `GET /loans/overdue` after overdue loan is returned | Returned loan no longer appears |

---

## Extension Configuration

| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | Workflow start |
| Playwright Test Automation | Yes (mandatory) | Workflow start |
| Resiliency Baseline | No | Requirements Analysis |
| Property-Based Testing | No | Requirements Analysis |

---

## Clarifying-Question Answers (verbatim)

1. Block lifted on return? **Yes — return clears the block immediately**
2. Overdue scope? **Open loans past due date only**
3. dueAt in all responses? **Yes — store and return dueAt everywhere**
4. Days late rounding? **Whole number, floor**
5. Resiliency extension? **No — skip**
6. Property-based testing? **No — skip**
