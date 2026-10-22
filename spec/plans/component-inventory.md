> **Existing-system context derived locally; Atlas was not consulted.**

# Component Inventory

## Application Packages

| Component | Path | Type | Purpose |
|---|---|---|---|
| HTTP entry point | `src/server.js` | Application | Process start; seeds store; binds HTTP listener |
| Express router | `src/app.js` | Application | Route definitions; HTTP-layer validation; delegates to store |
| In-memory store | `src/store.js` | Application — data layer | All runtime state; CRUD + lending lifecycle |

## Infrastructure Packages
- None — no CDK, Terraform, or CloudFormation

## Shared Packages
- None — single-module monolith

## Test Packages

| Component | Path | Type | Purpose |
|---|---|---|---|
| Store unit tests | `test/books.test.js` | Tests (unit) | Node built-in test runner; exercises store-layer functions directly |

## Total Count
- **Total source files**: 4 (measured: `find src test -type f | wc -l` = 4)
- **Application source**: 3 (`src/`)
- **Test files**: 1 (`test/`)
- **Infrastructure**: 0
- **Shared / library**: 0
