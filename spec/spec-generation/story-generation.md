# Story Generation Plan — GET /books/oldest

Cycle: books-oldest · AIRE v1.0 · Inputs: spec/plans/requirements.md (Current Cycle, REQ-F-07..13, REQ-NF-05..08)

## SPIDR Analysis (Step 1.5)

Capability: GET /books/oldest

| Axis | Finding |
|---|---|
| Rules | Two distinct selection rules beyond "smallest year": tie-break by lowest id (REQ-F-10) and ignore books without an integer year (REQ-F-11) |
| Paths | Happy path (200 with a book, REQ-F-08/09) and an empty path (404 "No books found", REQ-F-12) |
| Interfaces | One REST endpoint |
| Data | No new data type; reads the existing book shape |
| Steps | Single atomic read |
| CRUD | Read only |

SPIDR axes used: **Paths** (200 vs 404) and **Rules** (tie-break + unusable years).

Granularity ceiling: a single story would hold three scenario classes (happy path, error/empty
path, edge rules), which breaks the "one scenario class per story" ceiling. Splitting along the axes
above gives three stories, each with one scenario class and at most 4 ACs:

| Proposed | Title | Scenario class | Covers | Requires |
|---|---|---|---|---|
| 2.1 | Return the oldest book | Happy path | REQ-F-07, REQ-F-08, REQ-F-09, REQ-F-13 (200 test), REQ-NF-05..08 | none |
| 2.2 | Return 404 when there is no oldest book | Error / empty path | REQ-F-12, REQ-F-13 (404 test) | 2.1 (route exists) |
| 2.3 | Break ties by id and skip books with no usable year | Edge rules | REQ-F-10, REQ-F-11, REQ-F-13 (edge tests) | 2.1 (selection exists) |

Numbering continues from the previous cycle (story 1.1) so IDs never collide in the shared tracker.

Parallelism: 2.1 first; then 2.2 and 2.3 can run in parallel (team_size 2).

## Plan

- [x] SPIDR analysis and granularity ceiling check
- [x] Answer: target story count
- [x] Generate stories.md (Epic header, narrative, persona, ACs, Covers per story)
- [x] Update personas.md (Developer / API consumer)
- [x] Add Story Tracker rows (Requires TBD, Tracker ID LOCAL, Ready for Development)
- [x] Requirements full-coverage check (Rule 3) and coverage matrix
- [x] Granularity check (Step 18.6)
- [x] GATE 1 — story set approval

Granularity outcome: planned 2.3 split into 2.3 (tie-break) and 2.4 (unusable years) because its title joined two rules with "and" — 4 stories generated instead of 3.

## Plan Approach
- Breakdown: Feature-based, sliced by path and rule
- team_size: 2 (fixed default)
- story_creation_mode: all-at-once (fixed default)

## Mandatory Question: Number of Stories

How many user stories should I create for this work?

Recommended: 3 stories (range 1-3). Why: the change carries three scenario classes (200 happy path,
404 empty path, tie-break and unusable-year rules); the granularity ceiling allows one class per
story, and 2.2 and 2.3 can then run in parallel after 2.1. Choosing 1 keeps it to a single PR
(about 15 lines of code) but deliberately overrides the granularity ceiling; that override would be
logged.

Reply with a number, or "ok" to accept 3.

[Answer]: ok — accept 3 (Helix band Approve)
