# Eval Summary — Story 1.1: Search bookshelf by title and author

**Generated**: 2026-10-22T06:02:15Z
**Branch**: story/1.1-search-bookshelf-by-title-and-author
**Eval Framework**: 1.0 | **Rubric**: 1.0.0

## Overall Verdict: ✅ PASS

Static Eval: PASS (7 of 9 checks ran — 2 N/A)
Unit Coverage: PASS (16/16 tests, 100% changed-line coverage)
Behaviour B1: PASS (9 scenarios, 70 steps)
Behaviour B2: PASS (no regression in previously-passing scenarios)
Behaviour B3: N/A (not the last story)
J1 Architecture: PASS (score 1.00 ≥ threshold 0.70)
J2 Security: PASS (score 1.00 ≥ threshold 0.70)
Code Review: APPROVED (zero findings)

## Gate Results

| Gate | Status | Detail |
|---|---|---|
| D1 Lint | ✅ PASS | 0 new errors (delta = 0) |
| D2 Types | N/A | Plain JavaScript; no type checker in ecosystem |
| D3 SAST | ✅ PASS | 0 new findings; 1 pre-existing Express advisory (unchanged) |
| D4 Deps | ✅ PASS | 0 vulnerabilities |
| D5 Licenses | ✅ PASS | No disallowed licenses |
| D6 Complexity | ✅ PASS | 0 violations |
| D7 Secrets | ✅ PASS | 0 findings (regex fallback — gitleaks binary incompatible on platform) |
| Unit Coverage | ✅ PASS | 16/16 pass; 100% changed lines; 91% changed branches |
| Behaviour B1 | ✅ PASS | 9 scenarios, 70 steps — all passing |
| Behaviour B2 | ✅ PASS | No regression in previously-green scenarios |
| Behaviour B3 | N/A | Not the last story (1.2, 1.3 still open) |
| J1 Architecture | ✅ PASS | 1.00 ≥ 0.70 (ARCH-01/02/03 met; ARCH-04 N/A — year matching is Story 1.2) |
| J2 Security | ✅ PASS | 1.00 ≥ 0.70 (SEC-01/02/03/04 all met) |
