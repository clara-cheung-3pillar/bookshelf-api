> _Existing-system context derived locally; Atlas was not consulted._

# Execution Plan — Book Review Feature

## Detailed Analysis Summary

### Transformation Scope (Brownfield)
- **Transformation Type**: Single-component change — no architectural transformation
- **Primary Changes**: New in-memory reviews store; 2 new Express routes (`GET /books/:id/reviews`, `POST /books/:id/reviews`); 1 modified route (`GET /books/:id` adds `averageRating`)
- **Files touched**: `src/store.js`, `src/app.js`, `test/books.test.js`

### Change Impact Assessment
- **User-facing changes**: Yes — new endpoints and a new field on `GET /books/:id`
- **Structural changes**: No — existing Express factory-function + in-memory store architecture unchanged
- **Data model changes**: Yes — new `reviews Map` with Review objects `{ id, bookId, borrower, rating, comment, createdAt }`
- **API changes**: Yes — 2 new endpoints + `averageRating` field on existing response
- **NFR impact**: Low — input validation is the only NFR concern; no performance, scalability, or cloud infrastructure considerations for this demo API

### Component Relationships (Brownfield)
- **Primary component**: `src/app.js` (route layer) + `src/store.js` (data layer)
- **Infrastructure components**: None
- **Shared components**: None
- **Dependent components**: None
- **Supporting components**: `test/books.test.js` (unit tests)

### Risk Assessment
- **Risk Level**: Low
- **Rollback Complexity**: Easy — isolated to 2 source files; git revert
- **Testing Complexity**: Simple — same test patterns as existing store tests

---

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph PLANNING["PLANNING PHASE"]
        WD["Workspace Detection\nCOMPLETED"]
        RE["Reverse Engineering\nCOMPLETED (local)"]
        RA["Requirements Analysis\nCOMPLETED"]
        US["User Stories\nCOMPLETED (GATE 1 approved)"]
        DG["Dependency Graph\nCOMPLETED"]
        WP["Workflow Planning\nIN PROGRESS"]
        AD["Application Design\nSKIP"]
    end

    subgraph IMPLEMENTATION["IMPLEMENTATION PHASE"]
        FD["Functional Design\nSKIP"]
        NFRA["NFR Requirements\nSKIP"]
        NFRD["NFR Design\nSKIP"]
        ID["Infrastructure Design\nSKIP"]
        SPECS["Behaviour Specs and Test Plans\nevery work unit, before code\nALWAYS"]
        STOP["STOP — await dev-implement\nMANDATORY HALT"]
        CG["Code Generation\nper-story via dev-implement\nEXECUTE"]
        CR["Code Review and Remediate\nAUTOMATIC"]
    end

    subgraph veTRACK["Verification Engineer TRACK — parallel, ve-initiated"]
        BT["Test Plan execution per story\nmanual by Verification Engineer"]
        QS["ve Sign-off\nve-list-work"]
    end

    Start --> WD
    WD --> RE
    RE --> RA
    RA --> US
    US --> DG
    DG --> WP
    WP --> SPECS
    SPECS --> STOP
    STOP --> CG
    CG --> CR
    SPECS -.->|plans already approved| BT
    BT --> QS
    CR --> QS
    QS --> End(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RE fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style AD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style NFRA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style NFRD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray:5 5,color:#000
    style SPECS fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray:5 5,color:#000
    style STOP fill:#F44336,stroke:#B71C1C,stroke-width:3px,color:#fff
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CR fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
```

---

## Phases to Execute

### PLANNING PHASE
- [x] Workspace Detection — COMPLETED
- [x] Reverse Engineering — COMPLETED (local; Atlas not consulted)
- [x] Requirements Analysis — COMPLETED
- [x] User Stories — COMPLETED (GATE 1 approved)
- [x] Dependency Graph — COMPLETED
- [x] Workflow Planning — IN PROGRESS
- [x] Application Design — SKIP
  - **Rationale**: Changes are within existing component boundaries (store + routes pattern already established). No new components, no new service layers, no component dependencies to clarify.

### IMPLEMENTATION PHASE
- [x] Functional Design — SKIP
  - **Rationale**: No complex business logic beyond the review rules, which are fully specified in `requirements.md`.
- [x] NFR Requirements — SKIP
  - **Rationale**: No new performance/scalability/security considerations; existing NFR baseline (Security Baseline extension) is sufficient for this demo API.
- [x] NFR Design — SKIP (NFR Requirements skipped)
- [x] Infrastructure Design — SKIP
  - **Rationale**: No infrastructure changes — this remains an in-memory, single-process demo API.
- [ ] Behaviour Specs and Test Plans — EXECUTE (ALWAYS, at STOP CHECKPOINT, one approval gate)
  - **Rationale**: Every work unit's Gherkin `.feature` contract and manual test plan authored before any code is generated.
- [ ] Code Generation — EXECUTE (per-story via `dev-implement`)
  - **Rationale**: Implementation of both stories once specs and test plans are approved.
- [ ] Code Review and Remediate — AUTOMATIC (inside every `dev-implement` workflow)

### Verification Engineer TRACK (parallel — ve-initiated)
- Test plans authored at the STOP CHECKPOINT; Verification Engineer reviews and executes them once each story's PR merges
- Sign-off via `ve-list-work` on the `epic/book-reviews` branch

---

## Package Change Sequence (Brownfield)

Single-package repository. Sequential:
1. Story 1.1 — introduces the review store + GET endpoints (no prerequisites)
2. Story 1.2 — adds POST endpoint (requires 1.1's store functions)

---

## Success Criteria
- **Primary goal**: Borrowers who have returned a book can rate it (1–5) with an optional comment; the team can see reviews and the average rating
- **Key deliverables**: `POST /books/:id/reviews`, `GET /books/:id/reviews`, `averageRating` in `GET /books/:id`, unit tests
- **Quality gates**: All existing tests pass; new tests cover all AC scenarios; Security Baseline compliance
