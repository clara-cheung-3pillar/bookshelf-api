# Execution Plan

Cycle: books-oldest — Add GET /books/oldest · Branch: helix-work/add-get-books-oldest · AIRE v1.0

> **Existing-system context derived locally; Atlas was not consulted.**

## Detailed Analysis Summary

### Transformation Scope (Brownfield Only)
- **Transformation Type**: Single component, additive — one new read-only endpoint
- **Primary Changes**: a read-only oldest-book lookup in `src/store.js`; a `GET /books/oldest` route in `src/app.js`, registered before `GET /books/:id`; a new test file in `test/`; one README table row
- **Related Components**: `src/server.js` (unchanged), existing tests `test/books.test.js` and `test/health.test.js` (unchanged, must keep passing)

### Change Impact Assessment
- **User-facing changes**: Yes — a new public endpoint for API consumers (additive)
- **Structural changes**: No — no new layers, modules or files in `src/`
- **Data model changes**: No — reads the existing book shape
- **API changes**: Yes — additive only; `GET /books/:id` keeps its behaviour (route order matters)
- **NFR impact**: Negligible — one linear scan over an in-memory map, no input, no auth change

### Component Relationships (Brownfield Only)
| Component | Role | Change Type | Change Reason | Change Priority |
|---|---|---|---|---|
| `src/store.js` | Primary | Minor | New read-only oldest-book lookup (2.1), refined by 2.3 and 2.4 | Critical |
| `src/app.js` | Primary | Minor | New route (2.1) and its 404 branch (2.2) | Critical |
| `test/books-oldest.test.js` | Supporting | Minor (new file) | Tests for every story | Important |
| `README.md` | Supporting | Configuration-only | Endpoint table row | Optional |
| `src/server.js` | Dependent | None | Unchanged; seeds and starts the app | — |

### Risk Assessment
- **Risk Level**: Low — isolated and additive
- **Rollback Complexity**: Easy — remove one route, one function, one test file
- **Testing Complexity**: Simple — `node:test` against the in-memory store and an ephemeral HTTP server

## Workflow Visualization

Workspace Detection -> Reverse Engineering (SKIP) -> Requirements Analysis -> User Stories -> Dependency Graph -> Workflow Planning -> Application Design (SKIP) -> Functional Design (SKIP) -> NFR Requirements and Design (SKIP) -> Infrastructure Design (SKIP) -> Architecture Doc -> Behaviour Specs and Test Plans (1 approval) -> STOP -> Code Generation per story via dev-implement (2.1, then 2.2 / 2.3 / 2.4) -> Code Review -> Pull Request

## Phases to Execute

### PLANNING PHASE
- [x] Workspace Detection — COMPLETED
- [x] Reverse Engineering — SKIPPED (local RE docs in spec/plans/ reused)
- [x] Requirements Analysis — COMPLETED
- [x] User Stories — COMPLETED (GATE 1 approved)
- [x] Dependency Graph — COMPLETED
- [ ] Execution Plan — IN PROGRESS
- [ ] Application Design - SKIP
  - **Rationale**: no new components or services; the change stays inside the existing route and store modules.

### IMPLEMENTATION PHASE
- [ ] Functional Design - SKIP
  - **Rationale**: no new data model; the only business rules (smallest integer year, lowest-id tie-break, skip unusable years, 404 when none) are fully specified in REQ-F-09..REQ-F-12 and the story ACs.
- [ ] NFR Requirements - SKIP
  - **Rationale**: the existing NFR setup is enough; the Security Baseline is enforced at Code Review regardless.
- [ ] NFR Design - SKIP
  - **Rationale**: NFR Requirements skipped.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: no deployment, networking, storage or scaling change.
- [ ] Behaviour Specs & Test Plans - EXECUTE
  - **Rationale**: always; one Gherkin contract and one manual test plan per story, one approval at the STOP checkpoint.
- [ ] Code Generation - EXECUTE
  - **Rationale**: always; per story via `dev-implement`, 2.1 first.

### Verification Engineer TRACK
Test plans are authored at the STOP checkpoint and executed by the Verification Engineer after each story's PR merges, with sign-off through `ve-list-work`. This workflow does not schedule or run it.

## Package Change Sequence (Brownfield Only)
Single package. Order by story: 2.1 (store lookup + route + test file) -> 2.2, 2.3, 2.4 in parallel.

## Estimated Timeline
- **Total Phases**: 7 executed stages (of 15), 4 stories
- **Estimated Duration**: under a day of agent time; dominated by review and merge of 4 story PRs

## Success Criteria
- **Primary Goal**: `GET /books/oldest` returns the oldest book (200) or `{ "error": "No books found" }` (404), as specified
- **Key Deliverables**: store lookup, route, tests for 200 / 404 / tie-break / unusable years, README row
- **Quality Gates**: unit tests and full regression pass; coverage threshold from `tests/.evals/config.json`; Security Baseline review clean; J1 architecture and J2 security judges pass
- **Integration Testing**: existing `GET /books`, `GET /books/:id` and `GET /health` tests stay green
- **Operational Readiness**: no config or deployment change; `npm start` unchanged
