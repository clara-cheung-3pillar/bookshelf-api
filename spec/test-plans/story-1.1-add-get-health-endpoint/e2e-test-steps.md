# E2E Test Steps — Story 1.1: Add GET /health endpoint

**System Under Test**: bookshelf-api running locally on `epic/health-endpoint` branch (merged PR)
**Base URL**: http://localhost:3000

---

## TC-E2E-01 — Operator confirms service is alive via health check

**AC**: AC-1, AC-2, AC-3
**REQ**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04

**Journey**: Developer/Ops checks service liveness with curl

**Preconditions**:
1. Server running locally (`npm start`)
2. curl or equivalent HTTP client available

**Steps**:
1. Open a terminal
2. Run `curl -s -o response.json -w "%{http_code}" http://localhost:3000/health`
3. Note the printed HTTP status code
4. Run `cat response.json | node -e "const d=require('fs').readFileSync('/dev/stdin','utf8'); const j=JSON.parse(d); console.log(JSON.stringify(j,null,2))"`

**Expected Results**:
- HTTP status printed is `200`
- JSON contains `"status": "ok"`
- JSON contains `"uptimeSeconds"` as a positive number
- JSON contains `"bookCount"` as an integer

**Pass Criteria**: All fields present with correct types and values
**Fail Criteria**: Non-200 status, missing fields, or wrong types
**Cleanup**: Delete `response.json`

---

## TC-E2E-02 — bookCount matches the actual book catalogue

**AC**: AC-4
**REQ**: REQ-F-05

**Preconditions**:
1. Server running with default seed (4 books)
2. curl available

**Steps**:
1. Run `curl -s http://localhost:3000/books | node -e "const d=require('fs').readFileSync('/dev/stdin','utf8'); console.log(JSON.parse(d).length)"` — note the count (expected: 4)
2. Run `curl -s http://localhost:3000/health | node -e "const d=require('fs').readFileSync('/dev/stdin','utf8'); console.log(JSON.parse(d).bookCount)"` — note the bookCount

**Expected Results**:
- Both commands print the same number (4 with default seed)

**Pass Criteria**: `bookCount` from `/health` equals the length of the `/books` array
**Fail Criteria**: Values differ
**Cleanup**: None

---

## TC-E2E-03 — Health endpoint does not break existing endpoints

**AC**: AC-5 (pre-existing tests still pass)
**REQ**: REQ-NF-01

**Preconditions**:
1. Epic branch checked out, `npm install` done

**Steps**:
1. Run `node --test test/*.test.js`
2. Check the summary line

**Expected Results**:
- `# tests N` where N ≥ 4 (3 pre-existing + at least 1 new health test)
- `# fail 0`

**Pass Criteria**: Zero failures; at least 4 tests pass
**Fail Criteria**: Any failure
**Cleanup**: None
