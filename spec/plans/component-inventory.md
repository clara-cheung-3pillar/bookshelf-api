> **Existing-system context derived locally; Atlas was not consulted.**

# Component Inventory

## Application Packages

| Component | File | Purpose |
|---|---|---|
| HTTP server | `src/server.js` | Entry point — seeds data, starts Express listener |
| Route layer | `src/app.js` | All 5 REST route handlers, input validation, JSON responses |
| Data/domain layer | `src/store.js` | In-memory Maps, business rules (lend, return), ID minting |

## Infrastructure Packages
- None — no CDK, Terraform, or container configuration present

## Shared Packages
- None — single-package project

## Test Packages

| File | Type | Coverage |
|---|---|---|
| `test/books.test.js` | Unit (store layer) | 3 tests: list books, lend once, return restores availability |

## Total Count
- **Total source files**: 4 (3 application, 1 test)
- **Application**: 3
- **Infrastructure**: 0
- **Shared**: 0
- **Test**: 1
