> *Existing-system context derived locally; Atlas was not consulted.*

# Component Inventory

## Application Packages
- `bookshelf-api` (root package) — Single-package Node.js REST API for shared team bookshelf management

## Infrastructure Packages
- None

## Shared Packages
- None

## Test Packages
- `test/books.test.js` — Unit tests for the store layer using Node.js built-in test runner (node:test)

## Total Count
- **Total Packages**: 1
- **Application**: 1
- **Infrastructure**: 0
- **Shared**: 0
- **Test**: 1 test file (part of the root package)

## Source File Inventory (measured: `ls src/ | wc -l` = 3)
| File | Type | Purpose |
|---|---|---|
| `src/server.js` | Application entry | Seeds store, starts HTTP listener |
| `src/app.js` | Route layer | Express route definitions and validation |
| `src/store.js` | Data layer | In-memory state for books and loans |

## Test File Inventory (measured: `ls test/ | wc -l` = 1)
| File | Type | Purpose |
|---|---|---|
| `test/books.test.js` | Unit tests | 3 tests covering store functions |
