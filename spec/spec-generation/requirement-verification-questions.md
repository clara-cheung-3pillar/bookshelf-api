# Requirement Verification Questions — books-pagination-sorting

## Intent Analysis

- **Request**: Add pagination and sorting to GET /books (`page`, `limit`, `sort=title|author|year`, `order=asc|desc`). Return total count. Add tests. Keep it to a single story.
- **Type**: Enhancement (improving existing endpoint)
- **Scope**: Single component (src/app.js handler + src/store.js listBooks + test/books.test.js)
- **Complexity**: Simple — no new data model, no authentication, no external dependencies
- **Depth**: Minimal

No functional clarifying questions required — the request is complete and unambiguous.

**Extension answers carried forward from prior cycle (same project, same prototype API):**

---

## Question 1: Resiliency Extensions

Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of directional, design-time best practices for building resilient systems (AWS Well-Architected Framework — Reliability Pillar): fault tolerance, high availability, observability, recoverability.

**What this extension is NOT.** It does not make the workload production-ready or certify any availability target.

A) Yes — apply the resiliency baseline as directional best practices (recommended for business-critical workloads)

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects)

X) Other (please describe)

[Answer]: B) No — skip the resiliency baseline

---

## Question 2: Property-Based Testing Extension

Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with significant business logic)

B) Partial — enforce PBT rules only for pure functions and serialisation round-trips

C) No — skip all PBT rules (suitable for simple CRUD applications or thin integration layers)

X) Other (please describe)

[Answer]: C) No — skip all PBT rules
