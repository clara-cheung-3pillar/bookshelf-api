# Requirements Clarification Questions — Book Reviews

Please answer each question below using the [Answer]: tag.

---

## Question 1
Should the API enforce that only borrowers who have **already returned** the book can post a review, or is this a guideline (any caller can POST a review for any book)?

A) Enforce it — the borrower must have a completed loan (returnedAt is set) for that book

B) Guideline only — any caller can POST a review supplying a borrower name; the API does not cross-check loans

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 2
Can the same borrower submit **more than one review** for the same book?

A) No — one review per borrower per book (reject duplicates with 409)

B) Yes — multiple reviews are allowed (e.g., borrower returned the book twice and wants to review both times)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 3
What does the **average rating** look like when a book has **no reviews yet**?

A) Omit the field entirely — `GET /books/:id` response does not include `averageRating` when there are no reviews

B) Include it as `null` — `"averageRating": null`

C) Include it as `0` — `"averageRating": 0`

X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question 4
For the **average rating value**, how should it be formatted when reviews exist?

A) Round to 1 decimal place (e.g., `4.3`)

B) Round to 2 decimal places (e.g., `4.33`)

C) Raw JavaScript float — no rounding (e.g., `4.333333...`)

X) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Question 5
What **fields** should a review object include in API responses?

A) Minimal — `{ id, bookId, borrower, rating, comment }`

B) Include timestamps — `{ id, bookId, borrower, rating, comment, createdAt }`

X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question: Resiliency Extensions
Should the resiliency baseline be applied to this project?

**What this extension is.** Enabling it applies a set of **directional, design-time best practices** for building resilient systems, derived from the **AWS Well-Architected Framework (Reliability Pillar)** and resilience-review guidance. It steers requirements, design, and code toward fault tolerance, high availability, observability, and recoverability — covering 15 practice areas across business goals, change management, observability, high availability, disaster recovery, and continuous improvement.

**What this extension is NOT.** Enabling it does **not** make your workload production-ready, nor does it certify or guarantee any availability, RTO, or RPO target. It is a **starting point** that scaffolds good resiliency decisions early — it is not a substitute for a formal **AWS Well-Architected Review** of the built system.

Treat the output as a well-grounded **first draft of your resiliency posture** to build on and validate — not a finished, production-certified result.

A) Yes — apply the resiliency baseline as directional best practices and design-time guidance

B) No — skip the resiliency baseline (suitable for PoCs, prototypes, and experimental projects)

X) Other (please describe after [Answer]: tag below)

[Answer]: B

---

## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Yes — enforce all PBT rules as blocking constraints

B) Partial — enforce PBT rules only for pure functions and serialization round-trips

C) No — skip all PBT rules (suitable for simple CRUD applications or thin integration layers)

X) Other (please describe after [Answer]: tag below)

[Answer]: C
