# Epic Brief — Health Endpoint

**Epic Key**: LOCAL (no tracker)  
**Epic Title**: Add GET /health Endpoint  
**Status**: In Progress  

## Summary

Add a simple health check endpoint to the bookshelf-api REST service that returns `{"status": "ok"}` with HTTP 200 status.

## Scope

- **Single endpoint**: `GET /health`
- **Response**: `{"status": "ok"}` (JSON)
- **HTTP Status**: 200 OK
- **Implementation**: One route handler in `src/app.js`
- **Test**: One unit test in `test/health.test.js`

## Acceptance Criteria

- GET /health returns HTTP 200
- Response body is `{"status": "ok"}`
- One test verifies both conditions
- No new dependencies added
- No authentication required

## Implementation Status

- **Endpoint**: ✅ Implemented in `src/app.js`
- **Test**: ✅ Implemented in `test/health.test.js`
- **All Tests Passing**: ✅ Yes (4/4 tests)

## Covered Stories

- Story 1.1: Add GET /health endpoint
