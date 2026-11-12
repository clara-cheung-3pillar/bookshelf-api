# Security Test Steps — Story 2.1: Add GET /books/random endpoint

**Purpose**: confirm the new endpoint adds no new exposure (Security Baseline, REQ-NF-08).
**Scope**: AC-1, AC-3, AC-4.

## System Under Test
| Item | Value |
|------|-------|
| Branch | `helix-work/add-get-books-random` (this cycle's integration branch) |
| This story's PR | Story 2.1 `[STORY]` PR into `helix-work/add-get-books-random`, merged (URL recorded in the Story Tracker once raised) |
| Confirm the story is in the build | `git log --oneline \| grep -i "books/random"` |
| How to build & run it | **Follow the project's own build docs** (README). This plan does not restate them. |
| Local base URL / port | `http://localhost:3000` (default port, from architecture.md Section 8) |
| Local services that must be up | none (in-memory store) |
| Test data / accounts to seed | The 4 books seeded at startup (ids 1 to 4, architecture.md / api-documentation.md). No accounts (no auth). |

> If the build or local run fails, that is a **blocker on the dev team**. Report it and do not log
> functional failures against a system that never started.

---

### TC-SEC-01 — Error response leaks no internals
| Field | Value |
|-------|-------|
| **Traces to** | AC-3 / REQ-NF-08 (Security Baseline: error handling) |
| **Type** | Security |
| **Priority** | P1 |
| **Preconditions** | Unseeded instance on port 3001, as in TC-API-03 |
| **Test data** | none |

**Steps**
1. Send `GET http://localhost:3001/books/random` and record the full response (headers and body).

**Expected result**
- Body is exactly `{"error":"No books"}`.
- No stack trace, file path, module name or Node/Express version appears in the body.

**Pass/Fail criteria**: PASS only if the body is the fixed message and nothing else.
**Cleanup**: stop the port-3001 process.

### TC-SEC-02 — Response exposes only the public book fields
| Field | Value |
|-------|-------|
| **Traces to** | AC-1 / REQ-NF-08 (Security Baseline: data exposure) |
| **Type** | Security |
| **Priority** | P2 |
| **Preconditions** | Freshly started local instance; lend book 2 to borrower `"Sam"` via `POST /books/2/loans` |
| **Test data** | borrower `"Sam"` |

**Steps**
1. Send `GET http://localhost:3000/books/random` 40 times.
2. Inspect every body.

**Expected result**
- Every body has only `id`, `title`, `author`, `year`, `available`.
- No body contains the borrower name `"Sam"` or any loan record field (`borrower`, `lentAt`, `returnedAt`).

**Pass/Fail criteria**: PASS if no extra field or loan data appears in any response.
**Cleanup**: restart the instance.

### TC-SEC-03 — Injection-style path input is not executed
| Field | Value |
|-------|-------|
| **Traces to** | AC-4 / REQ-F-11, REQ-NF-08 (Security Baseline: input validation) |
| **Type** | Security |
| **Priority** | P3 |
| **Preconditions** | Freshly started local instance |
| **Test data** | paths `/books/random%27%20OR%201=1`, `/books/random/../1`, `/books/random?x=<script>` |

**Steps**
1. Send `GET` to each test path.

**Expected result**
- `/books/random%27%20OR%201=1`: `404 {"error":"Book not found"}` (treated as a non-existent id).
- `/books/random/../1`: normalised by the client or server to `/books/1`, or `404`; never a 5xx.
- `/books/random?x=<script>`: `200` with a book; the query value is not echoed in the body.

**Pass/Fail criteria**: PASS if no response is `5xx` and no input is reflected in a body.
**Cleanup**: none
