# Security Test Steps — Story 1.1: Add GET /health endpoint

**System Under Test**: bookshelf-api running locally on `epic/health-endpoint` branch (merged PR)
**Base URL**: http://localhost:3000
**Security rules in scope**: SECURITY-03, SECURITY-07, SECURITY-11, SECURITY-13, SECURITY-16

---

## TC-SEC-01 — Response contains no sensitive data (SECURITY-07, SECURITY-11)

**AC**: AC-2, AC-3, AC-4 (response fields are non-sensitive)
**REQ**: REQ-NF-04

**Preconditions**: Server running with default seed

**Steps**:
1. Send `GET /health`
2. Inspect every key in the response body

**Expected Results**:
- Body contains ONLY: `status`, `uptimeSeconds`, `bookCount`
- No environment variables, credentials, connection strings, API keys, or PII
- No Node.js version, OS info, or internal module paths
- No stack traces

**Pass Criteria**: Exactly 3 fields; none are sensitive
**Fail Criteria**: Any additional field that exposes internal/sensitive data
**Cleanup**: None

---

## TC-SEC-02 — Response does not include error stack traces (SECURITY-16)

**REQ**: REQ-NF-04

**Steps**:
1. Send `GET /health`
2. Inspect the response body for the string "at " (stack trace indicator), "Error:", "node_modules", or file paths

**Expected Results**:
- None of the above patterns appear in the response body

**Pass Criteria**: No stack-trace content
**Fail Criteria**: Any stack trace or internal path found
**Cleanup**: None

---

## TC-SEC-03 — No new dependencies introduced (SECURITY-13)

**REQ**: REQ-NF-01, REQ-NF-02

**Steps**:
1. Check out the `epic/health-endpoint` branch
2. Compare `package.json` `dependencies` and `devDependencies` against the `main` branch

**Expected Results**:
- No new entries in `dependencies`
- No new entries in `devDependencies`

**Pass Criteria**: `package.json` dependencies sections unchanged
**Fail Criteria**: Any new package added
**Cleanup**: None
