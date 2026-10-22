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
