# AIRE State

## AIRE Framework Version
- Version: 1.0

## Project Information
- Project Type: Brownfield
- Cycle: books-oldest — Add GET /books/oldest
- Start Date: 2026-11-12T10:09:43Z
- Current Stage: PLANNING - Workflow Planning

## Previous Cycle
- Cycle: epic/health-endpoint (story 1.1, Add GET /health endpoint)
- Status: Epic PR #2 merged into main (merge commit 57bf038); archive-epic was not run
- Previous state preserved in git history at commit 57bf038 (runtime-artifacts/aire-state.md)

## Helix Run
- Run ID: 996
- Studio: http://localhost:82/tasks/66/996

## Tracker
- Type: LOCAL
- Parent Epic: none
- Epic URL: —
- Project Key / Repo / Org: —

## Workspace State
- Existing Code: Yes
- Programming Languages: JavaScript (Node.js >= 20, Express 4.x)
- Build System: npm (tests: node --test test/)
- Project Structure: Monolith (small REST API)
- Workspace Root: repository root
- Code Root: src/
- Brownfield: true
- Reverse Engineering Artifacts: spec/plans/ (local, generated 2026-10-22, commit 5de0457)
- Reverse Engineering Needed: No — atlas-deep-dive.md exists locally (reuse as-is)

## Code Location Rules
- Application code in src/, never in spec/
- Existing unit tests live in test/ (package.json test script); new unit tests follow that convention
- Documentation in spec/ only

## Context Project
- Existing Knowledge: No
- Existing Knowledge Path(s): —
- New References: No
- New Reference Path(s): —
- Recorded: via Helix band Approve (interpreted as 1) no 2) no)

## Helix MCP Binding
- Server: helix
- Docs tool(s): mcp__helix__list_solution_documents_tool, mcp__helix__get_solution_document_tool
- Status: Connected
- Resolved: 2026-11-12T10:10:02Z

## Atlas Gate Decision
- Decision: B — proceed without Atlas; reuse locally generated reverse-engineering artifacts (carried from previous cycle)
- Source: local-generation (recorded 2026-10-22T04:50:03Z)

## Branching
- Base Branch: main
- Epic Branch: helix-work/add-get-books-oldest (cut from main by the Helix band; used as this cycle's integration branch)
- Epic PR: (not raised, raised at cycle end via pr-generator)

## Extension Configuration
| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | Yes (mandatory) | workflow start |
| Playwright Test Automation | Yes (mandatory) | workflow start |
| Resiliency Baseline | No | previous cycle — Requirements Analysis |
| Property-Based Testing | No | previous cycle — Requirements Analysis |

## CI/CD Configuration
- Enabled: No
- Source: user opt-out (previous cycle, recorded 2026-10-22T05:14:02Z — reused, not re-asked)

## Story Generation Config
- team_size: 2
- story_creation_mode: all-at-once
- target_story_count: 3 (accepted via Helix band Approve); generated 4 — granularity split of planned 2.3 (logged)

## Story Tracker

| Story ID | Title | Requires | Tracker ID | Status | PR | Merged | Start | End | Recorded |
|---|---|---|---|---|---|---|---|---|---|
| 2.1 | Return the oldest book | none | LOCAL | Ready for Development | — | — | — | — | 2026-11-12T17:47:31Z |
| 2.2 | Return 404 when there is no oldest book | 2.1 | LOCAL | Ready for Development | — | — | — | — | 2026-11-12T17:47:31Z |
| 2.3 | Break ties on the earliest year by lowest id | 2.1 | LOCAL | Ready for Development | — | — | — | — | 2026-11-12T17:47:31Z |
| 2.4 | Skip books without a usable publication year | 2.1 | LOCAL | Ready for Development | — | — | — | — | 2026-11-12T17:47:31Z |

## Dependency Graph

```mermaid
graph TD
    S21["2.1 Return the oldest book (ready)"]
    S22["2.2 Return 404 when there is no oldest book"]
    S23["2.3 Break ties on the earliest year by lowest id"]
    S24["2.4 Skip books without a usable publication year"]
    S21 --> S22
    S21 --> S23
    S21 --> S24
```

- 2.2 requires 2.1 — needs the GET /books/oldest route and the store lookup at run time
- 2.3 requires 2.1 — refines the store lookup 2.1 creates
- 2.4 requires 2.1 — refines the store lookup 2.1 creates (its 404 outcome is checked at store level, so no edge to 2.2)

Ready now: **2.1**. Blocked: 2.2, 2.3, 2.4 (each by 2.1). After 2.1 merges, 2.2, 2.3 and 2.4 can run in parallel (team_size 2).

## Stage Progress
### PLANNING PHASE
- [x] Workspace Detection
- [x] Reverse Engineering — SKIPPED (local RE docs reused)
- [x] Requirements Analysis — approved 2026-11-12T10:21:19Z
- [x] User Stories — GATE 1 approved 2026-11-12T17:47:31Z
- [x] Dependency Graph — 2026-11-12T17:47:31Z
- [ ] Workflow Planning

## Current Status
Dependency Graph done; Workflow Planning in progress.
