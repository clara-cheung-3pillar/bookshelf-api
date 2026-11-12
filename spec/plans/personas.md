# Personas — bookshelf-api

> **Existing-system context derived locally; Atlas was not consulted.**

## Persona 1: Developer / Service Operator

| Field | Value |
|---|---|
| Name | Dev/Ops team member |
| Role | Developer or operator running or integrating with bookshelf-api |
| Goals | Quickly confirm the service is alive and healthy; understand uptime and data state at a glance |
| Pain Points | No existing health signal — must inspect logs or attempt a data endpoint to check liveness |
| Relevant Stories | 1.1 — Add GET /health endpoint |

**Narrative**: As a developer or operator, I want a lightweight endpoint I can hit with curl, a load balancer probe, or a monitoring tool to confirm bookshelf-api is running and report its current uptime and book count — without making a data-altering request.

## Persona 2: API Consumer

| Field | Value |
|---|---|
| Name | Integration developer |
| Role | Builds a client (web page, script, bot) on top of bookshelf-api |
| Goals | Get answers in one call, in a stable shape, with clear errors |
| Pain Points | Has to fetch every book and sort client-side to find the oldest; ambiguous results when years tie or are missing |
| Relevant Stories | 2.1 Return the oldest book · 2.2 Return 404 when there is no oldest book · 2.3 Break ties on the earliest year by lowest id · 2.4 Skip books without a usable publication year |

**Narrative**: As a developer building on the bookshelf, I want one endpoint that names the oldest book, always the same one for the same data, and a plain 404 when there is none, so my client stays simple.
