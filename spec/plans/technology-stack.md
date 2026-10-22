> **Existing-system context derived locally; Atlas was not consulted.**

# Technology Stack

## Programming Languages
- JavaScript (CommonJS / Node.js) — v22.23.3 (runtime); `>=20` required — all application and test code

## Frameworks
- Express — ^4.19.2 — HTTP routing, JSON body parsing, middleware

## Infrastructure
- None (no cloud services, no containers defined)

## Build Tools
- npm — 10.9.9 — dependency management, script runner (`start`, `test`)
- Node.js built-in test runner (`node --test`) — 22.x — test execution (no external test framework)

## Testing Tools
- Node.js built-in `node:test` module — 22.x — test harness
- Node.js built-in `node:assert` module — 22.x — assertions

## Notable Absences
- No TypeScript
- No linting configuration (no .eslintrc / .prettierrc)
- No CI/CD pipeline file
- No ORM or database driver (in-memory only)
- No authentication / authorisation layer
- No environment variable validation library
