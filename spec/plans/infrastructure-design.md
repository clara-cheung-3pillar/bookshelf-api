# Infrastructure Design: Add GET /books/count Endpoint

## Overview

This document maps the logical software components of the new `GET /books/count` endpoint to the existing deployment infrastructure. The analysis confirms that **no new infrastructure services or resources are required**. The endpoint executes within the existing Express 4.x application deployment, reuses the existing in-memory store service, and leverages existing testing and observability infrastructure.

---

## Deployment Environment

### Current Infrastructure (Unchanged)

| Component | Technology | Instance | Purpose | Change |
|-----------|---|---|---|---|
| **Application Runtime** | Node.js (existing version) | Single instance | Executes Express app and all handlers | None |
| **Web Server** | Express 4.x | Single instance | Routes HTTP requests to handlers | Extend (add route `/books/count`) |
| **Data Storage** | In-memory (BookStore object) | Single instance per app process | Holds book list; reused for count query | None |
| **Test Runner** | npm (Node.js built-in) | Local dev + CI environment | Executes test suite | Extend (add one integration test) |
| **Deployment Model** | Monolithic Node.js app | Single process or container | Runs Express server with store | None |

### Deployment Diagram (Textual)
