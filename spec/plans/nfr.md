# Non-Functional Requirements and Design: Add GET /books/count Endpoint

## NFR Requirements

### Analysis Summary
The endpoint addition is trivial with no stated performance, security, scalability, or availability constraints. The tech stack (Express 4.x on Node.js) is already fixed. The change is a simple read-only query on an in-memory store with no new failure modes, external dependencies, or concurrency complexity.

| Category | Requirement ID | Requirement | Target / Measure | Covers REQ-IDs | Rationale |
|----------|---|---|---|---|---|
| **Performance** | NFR-01 | Not applicable | N/A | (none) | Simple in-memory query with no stated latency SLA or threshold |
| **Scalability** | NFR-02 | Not applicable | N/A | (none) | Single endpoint on existing monolith; no horizontal scaling, sharding, or caching concerns |
| **Availability** | NFR-03 | Not applicable | N/A | (none) | Synchronous operation; availability depends on base app availability (unchanged) |
| **Security** | NFR-04 | Not applicable | N/A | (none) | Read-only public endpoint; no authentication, authorization, or sensitive data exposure |
| **Reliability** | NFR-05 | Not applicable | N/A | (none) | No new failure modes; store service unavailability already handled by app-level error handling |
| **Maintainability** | NFR-06 | Follow existing code patterns | Code style matches `/health` endpoint and existing handlers | REQ-NF-1, REQ-NF-3 | Consistency reduces cognitive load; no new patterns or abstractions needed |
| **Observability** | NFR-07 | Not applicable | N/A | (none) | Simple operation requires no new logging, metrics, or tracing beyond existing app setup |

### Tech Stack Decisions
- **Framework**: Express 4.x (existing; no change)
- **Runtime**: Node.js (existing; no change)
- **Testing**: Node.js built-in test runner via npm (existing; no change)
- **Rationale**: Endpoint reuses all existing infrastructure; no new tools, libraries, or platform changes required.

---

## NFR Design

### Analysis Summary
The endpoint requires no new design patterns, logical components, or resilience mechanisms. All concerns map to existing infrastructure. The design is implicit: reuse the Express handler pattern from `/health` endpoint and query the existing store service.

| Pattern / Component | Purpose | Where It Lives | Covers NFR-IDs | Rationale |
|---|---|---|---|---|
| **Request Handler Pattern** | Route `GET /books/count` to handler function | `src/app.js` lines 12–14 (new code) | NFR-06 | Reuse existing Express handler pattern; no new abstraction |
| **Store Query Reuse** | Delegate count operation to existing service | `src/store.js` → `listBooks()` (existing method) | NFR-06 | No new components; reuse proven method |
| **HTTP Response** | Return JSON with count field | `src/app.js` response body | NFR-06 | Follow existing `/health` endpoint response format |
| **Error Handling** | Not applicable | Existing app-level error handler | NFR-05 | Store service errors already caught by app middleware |
| **Fault Tolerance** | Not applicable | N/A | (none) | No external dependencies or timeout concerns; in-memory operation |
| **Caching** | Not applicable | N/A | (none) | No stated performance requirement; count changes on each request (consistent with store mutations) |
| **Circuit Breaker** | Not applicable | N/A | (none) | No external services; store is local in-memory object |
| **Logging / Metrics** | Not applicable | N/A | (none) | No new observability layer needed beyond existing app setup |
| **Rate Limiting** | Not applicable | N/A | (none) | No constraint specified; standard public endpoint |
| **Concurrency / Locking** | Not applicable | N/A | (none) | Out of scope; relies on external synchronization (unchanged) |

### Design Notes
- The endpoint follows the existing `/health` endpoint pattern verbatim: single route, single handler function, JSON response, HTTP 200.
- No new middleware, service layer, or abstraction is introduced.
- All logical components (store, Express router, HTTP response) already exist and require no modification.
- Risk is minimal because the change is purely additive and isolated; existing error handling and infrastructure are sufficient.

---

## Assumptions

- NFR Requirements and NFR Design both run despite minimal scope, per explicit user instruction ("Run NFR Requirements, then NFR Design, in the same file")
- No performance, security, scalability, or availability constraints are stated for a simple read-only count operation on an in-memory store; all NFR categories marked "Not applicable" with rationale
- Tech stack is already fixed (Express 4.x, Node.js); no new technology selections needed
- Existing deployment, logging, and monitoring infrastructure is sufficient; no new observability patterns required
- The endpoint follows the existing pattern of the `/health` endpoint; no architectural innovation or design patterns apply
- Reliability and maintainability are met by simple, additive code with no failure modes beyond "store service unavailable" (covered by existing app-level error handling)
