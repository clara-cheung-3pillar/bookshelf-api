> _Existing-system context derived locally; Atlas was not consulted._

# Component Inventory

## Application Packages

| Component | Type | Purpose |
|---|---|---|
| `src/server.js` | Application bootstrap | Entry point — seeds store, starts HTTP listener |
| `src/app.js` | Route layer | HTTP routes, input validation, response formatting |
| `src/store.js` | Data/logic layer | In-memory persistence, book/loan business logic |

## Infrastructure Packages

None — no CDK, Terraform, or CloudFormation.

## Shared Packages

None — single-package repository.

## Test Packages

| File | Type | Purpose |
|---|---|---|
| `test/books.test.js` | Unit tests | Node.js `node:test` runner; 3 tests covering list, lend, and return |

## Total Count

- **Total Packages**: 1 (single npm package)
- **Application source files**: 3 (`server.js`, `app.js`, `store.js`)
- **Test files**: 1
- **Infrastructure**: 0
- **Shared/library**: 0
