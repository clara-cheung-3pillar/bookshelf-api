# Personas — bookshelf-api

> **Existing-system context derived locally; Atlas was not consulted.**

## Persona 1: Developer / Service Operator

| Field | Value |
|---|---|
| Name | Dev/Ops team member |
| Role | Developer or operator running or integrating with bookshelf-api |
| Goals | Quickly confirm the service is alive and healthy; understand uptime and data state at a glance |
| Pain Points | No existing health signal — must inspect logs or attempt a data endpoint to check liveness |
| Relevant Stories | Prior cycle story 1.1 — Add GET /health endpoint |

**Narrative**: As a developer or operator, I want a lightweight endpoint I can hit with curl, a load balancer probe, or a monitoring tool to confirm bookshelf-api is running and report its current uptime and book count — without making a data-altering request.

---

## Persona 2: API Consumer / Developer

| Field | Value |
|---|---|
| Name | Team member or frontend developer |
| Role | Consuming the bookshelf-api to display or manage the book catalogue |
| Goals | Browse the book catalogue efficiently; display books in a meaningful order (by title, author, or year); avoid loading the entire catalogue at once |
| Pain Points | `GET /books` returns all books in one flat array with no ordering or slicing — unusable for pagination UIs or sorted displays |
| Relevant Stories | 1.1 — Paginate and sort GET /books |

**Narrative**: As a frontend developer or API consumer, I want `GET /books` to accept page, limit, sort, and order parameters so I can build a paginated, sortable book list without fetching the entire catalogue on every render.
