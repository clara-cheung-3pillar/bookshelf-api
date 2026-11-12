# Story Generation Plan — Cycle 2: GET /books/random

> **Existing-system context derived locally; Atlas was not consulted.**

## Inputs
- Approved requirements: `spec/plans/requirements.md`, Cycle 2 section (REQ-F-07 to REQ-F-12, REQ-NF-05 to REQ-NF-08)
- Parent Epic: none (Tracker: LOCAL)
- team_size: 2 (fixed default, not asked)
- story_creation_mode: all-at-once (fixed)

## Breakdown approach
Feature-based: one capability (a random-book read endpoint) for one persona (the existing Developer / Service Operator, extended to API consumers).

## SPIDR slicing log
| Capability | Axis considered | Result |
|---|---|---|
| Random book read | Paths: happy (200) vs empty (404) | The empty path is a one-line guard in the same route, so the SPIDR "one-line variation" exception applies |
| Random book read | Interfaces / Data / Rules / Steps / CRUD | Not applicable: one REST read, no new data type, no extra rule, one step |

**Ceiling note**: one story carries two scenario classes (happy path and the empty-store error path). That breaks the granularity ceiling's "one scenario class" rule. Splitting would produce a 404 story that depends on the 200 story's route, so neither split gains parallelism. The recommendation below keeps one story and records this deviation. Choosing 2 splits it.

## Plan
- [x] Generate `spec/plans/stories.md` cycle-2 section (Story 2.1, numbered after cycle 1's story 1.1)
- [x] Extend `spec/plans/personas.md` (API consumer added to the existing persona)
- [x] ACs per story with `**Covers**:` lines
- [x] Requirements coverage check (all 10 cycle-2 REQ-IDs)
- [x] Granularity check
- [x] Add Story Tracker rows (Requires TBD, Tracker ID LOCAL)

## Questions

How many user stories should I create for this work?
Recommended: 1 story (range 1-2). Why: the 404 path is a one-line guard in the same route (SPIDR exception). A split 404 story would depend on the 200 story's route, so no parallelism is gained and team_size 2 cannot be used either way. 1 story deviates from the one-scenario-class ceiling; 2 stories meet it.
Reply with a number, or "ok" to accept 1.
[Answer]: ok (1 story) — via Helix band Approve
