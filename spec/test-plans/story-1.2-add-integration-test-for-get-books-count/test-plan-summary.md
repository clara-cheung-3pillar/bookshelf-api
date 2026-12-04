# Test Plan: Story 1.2 — Add Integration Test for GET /books/count

## Overview
This test plan defines the creation and verification of one integration test for the new GET /books/count endpoint. The test plan ensures the test exists, follows existing patterns, is executable, and verifies endpoint correctness without modifying any existing tests.

## Scope
- **In Scope**: New integration test for GET /books/count, test code location, test naming, test execution via npm test, test assertions, no modifications to existing tests
- **Out of Scope**: Test framework installation, CI/CD pipeline setup, performance benchmarking, manual testing procedures

## Test Environment
- **Stack**: Node.js / Express 4.x (npm test runner)
- **Test Data**: Seeded BookStore with 4 books
- **Test Framework**: Existing test infrastructure (supertest/Jest or similar in test/)
- **Test Command**: `npm test --silent` (per project_check)
- **Original Test Count**: 6 tests (3 store unit tests + 3 health endpoint tests)
- **New Test Count**: 7 tests (6 original + 1 for GET /books/count)

## Acceptance Criteria Coverage

| AC | Description | Test Case(s) |
|----|-------------|--------------|
| AC-1 | Integration test exists in test suite | TC-TEST-01 |
| AC-2 | Test verifies HTTP 200 response | TC-TEST-02 |
| AC-3 | Test verifies JSON structure with numeric count | TC-TEST-03 |
| AC-4 | Test verifies count accuracy | TC-TEST-04 |
| AC-5 | All 7 tests pass, no existing tests broken | TC-TEST-05 |

**Coverage**: 5/5 ACs have at least one test case. ✅

## Test Cases
