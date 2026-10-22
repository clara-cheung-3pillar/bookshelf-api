# Code Review — Story 1.1: Search bookshelf by title and author
**Version**: v1
**Review type**: INITIAL_REVIEW (auto-run from dev-implement)
**Reviewer**: AIRE v1.0 (automated)
**Date**: 2026-10-22T05:56:08Z
**Branch**: story/1.1-search-bookshelf-by-title-and-author
**Covers**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-05, REQ-NF-01, REQ-NF-02, REQ-NF-03

---

## Phase 1: Scope

**Files changed by this story:**
- `src/store.js` — `searchBooks(q)` added (title + author, case-insensitive)
- `src/app.js` — GET /books route updated to dispatch on `?q`
- `test/books.test.js` — 16 tests (3 pre-existing + 9 example-based + 3 PBT + 1 title-case)
- `package.json` — dev deps added (fast-check, eslint, @eslint/js, globals, license-checker)
- `eslint.config.js` — bootstrap lint config
- `.gitleaks.toml` — bootstrap secrets config

**Evidence reused from dev-implement run:**
- 16/16 tests passing
- Coverage: 94.49% line, 94.74% branch (changed code: searchBooks 100% line/80% branch; GET /books route handler 100% on changed path)

---

## Phase 2: AC Checklist

| AC | Criterion | Code evidence | Tests | Status |
|---|---|---|---|---|
| AC-1.1.1 | GET /books with no ?q calls listBooks() only | `q ? store.searchBooks(q) : store.listBooks()` — listBooks() called when q absent | HTTP test + PBT empty-string | ✅ MET |
| AC-1.1.2 | Title match, case-insensitive substring | `b.title.toLowerCase().includes(lower)` | "searchBooks matches title case-insensitively" + HTTP test | ✅ MET |
| AC-1.1.3 | Case-insensitivity is symmetric | Both sides lowercased | PBT case-insensitivity invariant (200 runs) | ✅ MET |
| AC-1.1.4 | Author match, case-insensitive substring | `b.author.toLowerCase().includes(lower)` | "searchBooks matches author case-insensitively" + HTTP test | ✅ MET |
| AC-1.1.5 | No-match returns 200 [] not 404 | filter returns [] when nothing matches; route always 200 | "returns empty array when nothing matches" + HTTP no-match test | ✅ MET |

**Requirements coverage:**
- REQ-F-01 (optional ?q): ✅ route reads `req.query.q`, dispatches conditionally
- REQ-F-02 (title, case-insensitive): ✅
- REQ-F-03 (author, case-insensitive): ✅
- REQ-F-05 (no-match → 200 []): ✅
- REQ-NF-01 (no perf regression unfiltered): ✅ listBooks() called directly, no filter loop
- REQ-NF-02 (backward-compatible): ✅ no query param → identical to prior behaviour
- REQ-NF-03 (no new prod deps): ✅ fast-check + lint tools are devDependencies only

---

## Phase 2.5: Security Baseline (diff-scoped, SECURITY-01…16)

Changed surface: `searchBooks(q)` in store.js and the GET /books route conditional in app.js.

| Rule | Check | Verdict |
|---|---|---|
| SEC-01 (injection) | q used only for string comparison — no eval, no shell, no DB | PASS |
| SEC-02 (data exposure) | Returns same Book fields as listBooks() — no new data | PASS |
| SEC-03 (prototype pollution) | q not used as a property key | PASS |
| SEC-04 (edge input crash) | empty/whitespace/long q: toLowerCase + includes handle gracefully | PASS |
| SEC-05…16 | No auth, no crypto, no secrets, no new API surface, no logging change | N/A — not introduced by this diff |

Pre-existing: 1 semgrep advisory (Express no-auth) — on untouched lines, advisory only.

---

## Phase 3.5: Judge Gates

### J1 — Architecture (rubric: architecture-rubric.json v1.0.0)

| ARCH-ID | Constraint | Score |
|---|---|---|
| ARCH-01 (0.30) | Route delegates, no filtering in app.js | PASS |
| ARCH-02 (0.30) | All filtering logic in store.js | PASS |
| ARCH-03 (0.25) | Case-insensitive via toLowerCase on both sides | PASS |
| ARCH-04 (0.15) | 4-digit guard for year matching | N/A — year matching is Story 1.2; not in this diff |

**J1 score (applicable constraints)**: 1.00 ≥ `llmJudgeArchitectureScoreMin` (0.70) → **PASS**

### J2 — Security (rubric: security-rubric.json v1.0.0)

| SEC-ID | Constraint | Score |
|---|---|---|
| SEC-01 (0.35) | No injection via ?q | PASS |
| SEC-02 (0.25) | No new sensitive data exposure | PASS |
| SEC-03 (0.25) | No prototype pollution | PASS |
| SEC-04 (0.15) | No crash on edge values | PASS |

**J2 score**: 1.00 ≥ `llmJudgeSecurityScoreMin` (0.70) → **PASS**

---

## Phase 4: Verdict

**Verdict: ✅ APPROVED — zero findings**

No 🔴 Blocker findings. No 🟠 High findings. All ACs met. All mapped requirements implemented as specified. Security baseline clean on changed surface. J1 = 1.00, J2 = 1.00.

**Story 1.1 is ready to commit and push.**
