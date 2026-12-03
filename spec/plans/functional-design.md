# Functional Design: Add GET /books/count Endpoint

## Overview

This document specifies the detailed functional (business logic) design for the new `GET /books/count` endpoint. The design is minimal and proportional to the trivial complexity of the feature: a read-only query operation that counts books in the existing store service and returns the count as JSON.

---

## Domain Model

### Existing Entities (No Changes)

The endpoint reuses two existing domain concepts:

#### Book
- **Attributes**: (not relevant to count operation; inherited from existing store)
- **Role**: The countable item; books are stored in the BookStore
- **Cardinality**: 0..* books in the store

#### BookStore / Store
- **Attributes**: 
  - `books[]`: ordered list of Book entities
- **Methods**: 
  - `listBooks()`: returns all books currently in the store
- **Role**: Data source; holds the books
- **Responsibility**: Maintain a consistent list of books

### New Entities
**None.** The endpoint does not introduce new domain entities, attributes, or relationships.

---

## Business Logic

### Operation: Get Book Count

**Purpose**: Return the total number of books currently in the store.

**Inputs**:
- None (GET request with no parameters or body)

**Processing**:
1. Query the store service via `store.listBooks()` to retrieve all books.
2. Count the number of items in the returned list.
3. Return the count as a JSON object: `{"count": <number>}`.

**Output**:
- JSON object: `{"count": <integer>}`
  - `count`: non-negative integer (0 or greater)
  - Type: number
  - Meaning: total books in the store at query time

**Side Effects**:
- None. This is a read-only operation. The store state is not modified.

**Idempotence**:
- Fully idempotent. Multiple identical requests return the same count (barring concurrent store mutations, which are out of scope).

**Atomicity**:
- Atomic at the method level. The count reflects the store state at the moment `listBooks()` is called. No transaction boundaries or multi-step consistency checks apply.

---

## Validation and Constraints

### Input Validation
- **HTTP Method**: GET only. No request body. No query parameters defined.
- **Path Parameters**: None.
- **Headers**: None required or validated for this operation.

**Result**: No input validation rules. The request format is implicit in the HTTP method and path.

### Output Validation (Implicit)
- **Response Format**: Valid JSON object with shape `{"count": <number>}`.
- **Count Value**: 
  - Must be non-negative integer (≥ 0).
  - Must equal `store.listBooks().length` at query time.
  - Always valid; no validation failure scenarios.

**Result**: No explicit validation rules. The count value is derived from the store state and is always valid by definition.

### Business Constraints
- **Consistency**: Count must reflect the store state at the moment of the query. No staleness constraints.
- **Latency**: No performance constraints specified. Endpoint should return promptly but no SLA defined.
- **Concurrency**: Not specified. Design assumes single-threaded or external synchronization (out of scope).

**Result**: No business constraints apply beyond accuracy at query time.

---

## Business Scenarios

### Scenario 1: Store Has Books (Happy Path)

**Setup**: Store contains 4 books (seeded test data).

**Flow**:
1. API consumer sends `GET /books/count`.
2. Endpoint queries `store.listBooks()` → returns list of 4 books.
3. Endpoint counts results → count = 4.
4. Endpoint returns `{"count": 4}` with HTTP 200.

**Expected Outcome**: Count accurately reflects the number of books.

**Validation Rules Checked**: Count is non-negative, matches store length, response is valid JSON.

---

### Scenario 2: Empty Store (Edge Case)

**Setup**: Store contains 0 books (empty).

**Flow**:
1. API consumer sends `GET /books/count`.
2. Endpoint queries `store.listBooks()` → returns empty list.
3. Endpoint counts results → count = 0.
4. Endpoint returns `{"count": 0}` with HTTP 200.

**Expected Outcome**: Count is 0, which is valid and meaningful (no books available).

**Validation Rules Checked**: Count is non-negative (zero is valid), response is valid JSON.

---

## Data Flow

### Request-to-Response Flow (Textual Diagram)
