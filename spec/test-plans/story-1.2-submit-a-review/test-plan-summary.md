# Test Plan — Story 1.2: Submit a review

**Story ID**: 1.2
**Tracker ID**: LOCAL
**Covers**: REQ-F-01, REQ-F-03, REQ-NF-01, REQ-NF-02

## Applicability

| Test Plan | Applies? | Why |
|---|---|---|
| Integration | Yes | Story touches both the route layer (src/app.js) and the data layer (src/store.js) for review creation and eligibility checks |
| E2E | Yes | Completes the write-side borrow-return-review journey |
| API | Yes | Adds POST /books/:id/reviews with 5 documented status codes |
| Contract | N/A | Single service, no microservices |
| Security | Yes | Return-check enforcement, duplicate check, input injection, error shape — all in scope |
| Performance | N/A | No performance targets defined |
| Accessibility | N/A | Backend API, no UI |

## Artifacts

- [integration-test-steps.md](./integration-test-steps.md)
- [e2e-test-steps.md](./e2e-test-steps.md)
- [api-test-steps.md](./api-test-steps.md)
- [security-test-steps.md](./security-test-steps.md)

## AC Coverage

| AC | Covered by |
|---|---|
| AC-1 | TC-INT-01, TC-INT-02, TC-E2E-01, TC-API-01, TC-API-02 |
| AC-2 | TC-INT-03, TC-API-03, TC-API-04, TC-API-05, TC-API-06, TC-API-07 |
| AC-3 | TC-INT-04, TC-API-08 |
| AC-4 | TC-INT-05, TC-INT-06, TC-API-09, TC-SEC-01, TC-SEC-02 |
| AC-5 | TC-INT-07, TC-API-10, TC-SEC-03 |
