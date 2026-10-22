# Story Generation Plan — bookshelf-api: GET /books Search Feature

**Generated**: 2026-10-22T05:11:16Z
**team_size**: 2 (fixed framework default — not asked)
**story_creation_mode**: all-at-once (fixed framework default — not asked)
**Breakdown approach**: Feature-Based (stories follow the SPIDR-sliced rules/paths of the search capability)

---

## SPIDR Analysis

| Capability | SPIDR axis | Story |
|---|---|---|
| GET /books with no ?q → all books unchanged | P (Paths — base path) | 1.1 |
| title/author case-insensitive substring match | R (Rules) + P (happy path) | 1.1 |
| No-match returns 200 [] | P (Paths — empty result) | 1.1 |
| Year match for exactly 4-digit q | R (Rules — distinct rule) | 1.2 |
| Non-4-digit q does not trigger year match | R (Rules — boundary) | 1.2 |
| Tests for all above | (part of each story's AC) | 1.1 + 1.2 |
| README documents ?q | (bundled with 1.2 — last deliverable) | 1.2 |

---

## Mandatory Question — Number of Stories

How many user stories should I create for this work?

   Recommended: 2 stories  (suggested range: 2–3)

   Why 2:
   - 7 functional requirements SPIDR-sliced: text search (title+author) is one rule-set, year matching is a distinct business rule — 2 clean slices
   - Keeps ≥ 2 stories runnable in parallel with team_size 2
   - Each story stays within the Step 1.5 hard sizing ceilings (≤5 ACs, one architectural layer, one scenario class)

   Reply with a number to override, or "ok"/"use recommended" to accept 2.

[Answer]: 2

---

## Plan Execution Checklist

### Part 1 — Planning
- [x] Step 1: team_size fixed at 2 (recorded in state)
- [x] Step 1.5: SPIDR analysis completed (Rules and Paths axes used)
- [x] Step 2: Story plan created (this document)
- [x] Step 3: Number-of-stories question answered: 2
- [x] Step 4: Mandatory artifacts identified (stories.md, personas.md, coverage matrix)
- [x] Step 5: Feature-Based breakdown approach selected
- [x] Step 6: Plan stored at spec/spec-generation/story-generation.md
- [ ] Step 12: Announce plan (auto-approved, no gate)

### Part 2 — Generation (all-at-once)
- [ ] Step 14.5: Record story_creation_mode: all-at-once
- [ ] Step 16: Generate all stories → stories.md
- [ ] Step 16: Generate personas → personas.md
- [ ] Step 17: Populate Story Tracker in aire-state.md
- [ ] Step 18.5: Requirements coverage check (blocking)
- [ ] Step 18.6: Granularity check (blocking)

### Part 3 — Push (after GATE 1)
- [ ] Step 24: LOCAL tracker — IDs minted locally (1.1, 1.2)
- [ ] Step 27: Verify Story Tracker updated

---

## Stories to Generate

### Story 1.1: Search bookshelf by title and author
**Persona**: Team Member (reader / API consumer)
**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-05, REQ-NF-01, REQ-NF-02, REQ-NF-03

ACs:
1. GET /books with no ?q returns all books (backward compat — REQ-F-01, REQ-NF-01, REQ-NF-02)
2. GET /books?q=<term> returns books whose title contains term (case-insensitive) — REQ-F-02
3. GET /books?q=<TERM> (uppercase) returns same results as ?q=<term> — REQ-F-02
4. GET /books?q=<term> returns books whose author contains term (case-insensitive) — REQ-F-03
5. GET /books?q=<no-match> returns 200 OK with [] — REQ-F-05

PBT properties: subset invariant, empty-string completeness, case-insensitivity invariant
No new npm packages — REQ-NF-03

### Story 1.2: Year search and documentation
**Persona**: Team Member (reader / API consumer)
**Covers**: REQ-F-04, REQ-F-06, REQ-F-07
**Requires**: 1.1 (year matching extends searchBooks introduced in 1.1)

ACs:
1. GET /books?q=<4-digit-year> includes books whose year equals that number — REQ-F-04
2. GET /books?q=<non-4-digit> does NOT match by year (e.g. "99" does not match year 1999) — REQ-F-04
3. All search tests (title, author, year) pass with node --test — REQ-F-06
4. README states ?q matches title, author (case-insensitive) and year (4-digit query) — REQ-F-07

PBT properties: year-match precision invariant, no-match invariant
