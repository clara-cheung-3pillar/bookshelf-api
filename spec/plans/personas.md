# Personas: Bookshelf API

## 1. API Consumer (Minimal Archetype)

**Role**: Client application or user querying the bookshelf API  
**Goal**: Retrieve the total number of books in the store with a lightweight, fast query  
**Pain Point**: Currently no direct endpoint to get the count without fetching all books

**Characteristics**:
- Needs HTTP 200 success and valid JSON response
- Expects response in a simple, predictable format (`{"count": <number>}`)
- No special authentication or authorization assumed

**Mapped Stories**:
- Story 1.1: Implements the endpoint that this persona will consume
- Story 1.2: Verifies the endpoint works correctly for this persona

---

## 2. API Developer (Team Member)

**Role**: Developer adding and testing the new endpoint  
**Goal**: Implement the feature following existing patterns and best practices  
**Pain Point**: Must avoid breaking existing functionality and follow code conventions

**Characteristics**:
- Reuses existing `store.listBooks()` function
- Follows Express.js patterns already in `src/app.js`
- Ensures all tests pass (existing + new)

**Mapped Stories**:
- Story 1.1: Owns endpoint implementation
- Story 1.2: Owns test logic and verification

---

## 3. QA Engineer (Implicit)

**Role**: Verification and regression testing  
**Goal**: Confirm endpoint correctness and integration with existing tests  
**Pain Point**: Need comprehensive tests that verify happy-path behavior and prevent regressions

**Characteristics**:
- Writes integration-level tests
- Verifies response status, format, and correctness
- Ensures all existing tests remain unchanged and passing

**Mapped Stories**:
- Story 1.2: Owns test design and execution
