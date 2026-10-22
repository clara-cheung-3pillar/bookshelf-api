> *Existing-system context derived locally; Atlas was not consulted.*

# Technology Stack

## Programming Languages
- JavaScript (ES2022) — Node.js >=20 — all application and test code

## Frameworks
- Express 4.19.2 — HTTP request routing, JSON middleware, route parameter parsing

## Infrastructure
- None (no cloud, no containers defined in this repo)

## Build Tools
- npm — dependency management and script runner (`start`, `test`)
- Node.js built-in test runner (`node:test`) — no external test framework dependency

## Testing Tools
- `node:test` (built-in) — test runner
- `node:assert` (built-in) — assertion library

## Runtime
- Node.js >=20 (LTS) — runtime engine
- In-process memory — data store (no external database)
