# Test Plan — Story 1.1: Read reviews and average rating

**Story ID**: 1.1
**Tracker ID**: LOCAL
**Covers**: REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05

## Applicability

| Test Plan | Applies? | Why |
|---|---|---|
| Integration | Yes | Story touches both the route layer (src/app.js) and the data layer (src/store.js) |
| E2E | Yes | Completes the read-side API journey: GET /books/:id/reviews and GET /books/:id with averageRating |
| API | Yes | Adds GET /books/:id/reviews (new endpoint) and modifies GET /books/:id (new field) |
| Contract | N/A | Single service, no microservices or external consumers |
| Security | Yes | Input validation (bookId type) and error shape enforcement in scope |
| Performance | N/A | No performance targets defined for this story |
| Accessibility | N/A | Backend API, no UI |

## Artifacts

- [integration-test-steps.md](./integration-test-steps.md)
- [e2e-test-steps.md](./e2e-test-steps.md)
- [api-test-steps.md](./api-test-steps.md)
- [security-test-steps.md](./security-test-steps.md)

## AC Coverage

| AC | Covered by |
|---|---|
| AC-1 | TC-INT-01, TC-E2E-01, TC-API-01 |
| AC-2 | TC-INT-02, TC-E2E-02, TC-API-02, TC-API-03 |
| AC-3 | TC-INT-03, TC-API-04 |
| AC-4 | TC-INT-04, TC-E2E-03, TC-API-05 |
| AC-5 | TC-INT-05, TC-INT-06, TC-E2E-04, TC-API-06 |
