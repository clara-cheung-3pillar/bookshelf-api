# Requirement Verification Questions

**Project**: bookshelf-api — loan due dates, overdue listing, and borrow blocking
**Stage**: Requirements Analysis
**Depth**: Standard

---

## Question 1: Overdue block — lifted on return?

When a borrower returns an overdue book, is their block automatically lifted so they can borrow again?

A) Yes — returning the overdue book clears the block immediately (recommended: simplest and most intuitive rule)
B) No — the borrower remains blocked even after returning; a manual admin action would be needed to clear the block
X) Other (please describe after [Answer]: tag below)

[Answer]: A — Yes, returning the overdue book clears the block immediately

---

## Question 2: GET /loans/overdue — open loans only or include returned-late loans?

Should the `GET /loans/overdue` endpoint list only **currently open** loans past their due date, or should it also include loans that were already returned late?

A) Open loans only — only loans that are still out AND past their due date (recommended: matches the blocking logic and is operationally useful)
B) All loans ever past their due date — includes both open overdue loans and loans that were returned after their due date
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3: dueAt field on Loan — surface it in all loan responses?

The due date (14 days from `lentAt`) could be calculated on-the-fly or stored in the Loan record. Should `dueAt` appear in all Loan JSON responses (i.e. from `POST /books/:id/loans`, `POST /loans/:id/return`, and `GET /loans/overdue`)?

A) Yes — store `dueAt` in the Loan object at creation time and return it in all loan responses (recommended: consistent, no recomputation, easy to display to clients)
B) Only in the overdue endpoint — calculate it server-side but don't add it to the standard Loan schema
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 4: Days late — rounding

How should "days late" be expressed in the `GET /loans/overdue` response?

A) Whole number, rounded down (floor of elapsed hours / 24) — e.g. 25 hours late = 1 day late (recommended: conservative, avoids overstating lateness)
B) Whole number, rounded up (ceiling) — e.g. 1 hour late = 1 day late
C) Exact decimal — e.g. 1.04 days late
X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 5: Resiliency Extensions

Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of **directional, design-time best practices** for building resilient systems, derived from the **AWS Well-Architected Framework (Reliability Pillar)** and resilience-review guidance. It steers requirements, design, and code toward fault tolerance, high availability, observability, and recoverability.

**What this extension is NOT.** Enabling it does **not** make your workload production-ready, nor does it certify any availability, RTO, or RPO target. It is a starting point, not a substitute for a formal AWS Well-Architected Review.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance
B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects) (recommended for this demo API)
X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 6: Property-Based Testing Extension

Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints (recommended for projects with business logic, data transformations, serialization, or stateful components)
B) Partial — enforce PBT rules only for pure functions and serialization round-trips
C) No — skip all PBT rules (suitable for simple CRUD applications or thin integration layers with no significant business logic) (recommended for this demo API)
X) Other (please describe after [Answer]: tag below)

[Answer]: C
