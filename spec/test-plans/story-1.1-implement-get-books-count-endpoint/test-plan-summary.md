# Test Plan: Story 1.1 — Implement GET /books/count Endpoint

## Overview
This test plan defines black-box verification of the new GET /books/count endpoint implementation. Tests verify that the endpoint is correctly registered, responds with the correct HTTP status, returns valid JSON in the expected format, and that the count value is accurate.

## Scope
- **In Scope**: GET /books/count endpoint functionality, HTTP status code, JSON response format, count accuracy, code pattern compliance, no modifications to existing code
- **Out of Scope**: Performance testing, load testing, error handling beyond HTTP 200 success path, authentication/authorization (not required)

## Test Environment
- **Stack**: Node.js / Express 4.x (npm test runner)
- **Test Data**: Seeded BookStore with 4 books
- **Test Type**: Integration testing (HTTP endpoint calls)
- **Test Framework**: Existing pattern (e.g., supertest/Jest in test/health.test.js)

## Acceptance Criteria Coverage

| AC | Description | Test Case(s) |
|----|-------------|--------------|
| AC-1 | Endpoint responds with HTTP 200 | TC-INT-01 |
| AC-2 | Response is valid JSON with "count" field (number) | TC-INT-02 |
| AC-3 | Count reflects store state | TC-INT-03 |
| AC-4 | No existing code modified | TC-CODE-01 (code review) |
| AC-5 | Follows existing code patterns | TC-CODE-02 (code review) |

**Coverage**: 5/5 ACs have at least one test case. ✅

## Test Cases
