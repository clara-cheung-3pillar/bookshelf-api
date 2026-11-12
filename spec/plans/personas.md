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

## Persona 2: API Consumer (cycle 2)

| Field | Value |
|---|---|
| Name | API consumer |
| Role | Developer building a client (UI, chat bot, script) on top of bookshelf-api; a specialisation of Persona 1 |
| Goals | Offer a reading suggestion from the shared shelf with a single request |
| Pain Points | Must fetch the full `/books` list and sample it client-side today |
| Relevant Stories | 2.1 — Add GET /books/random endpoint |
