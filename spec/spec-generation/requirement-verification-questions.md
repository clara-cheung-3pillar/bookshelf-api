# Requirement Verification Questions — health-endpoint

## Intent Analysis

- **Request**: Add a GET /health endpoint to bookshelf-api that returns status ok, uptime in seconds, and book count, with a test.
- **Type**: New Feature
- **Scope**: Single component (src/app.js + store.js read-only access + test file)
- **Complexity**: Trivial — no new data model, no authentication, no external dependencies
- **Depth**: Minimal

No functional clarifying questions required — the request is clear and complete.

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
