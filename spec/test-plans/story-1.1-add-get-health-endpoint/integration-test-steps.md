# Integration Test Steps — Story 1.1: Add GET /health endpoint

**System Under Test**: bookshelf-api running locally on `epic/health-endpoint` branch (merged PR)
**Base URL**: http://localhost:3000

---

## TC-INT-01 — Health endpoint returns correct JSON shape

**AC**: AC-1, AC-2, AC-3, AC-4
**REQ**: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05

**Preconditions**:
1. Server is started with `npm start` on the merged epic branch
2. Store is in the default seeded state (4 books)

**Steps**:
1. Send `GET http://localhost:3000/health`
2. Observe the HTTP response status code
3. Observe the response headers
4. Observe the response body

**Expected Results**:
- Status code is `200`
- `Content-Type` header contains `application/json`
- Body is valid JSON with exactly:
  - `status` = `"ok"` (string)
  - `uptimeSeconds` = a finite number ≥ 0 (float or integer)
  - `bookCount` = `4` (integer, equal to the number of seeded books)

**Pass Criteria**: All expected results observed
**Fail Criteria**: Any field missing, wrong type, or status ≠ 200
**Cleanup**: None

---

## TC-INT-02 — Health endpoint test passes in the test suite

**AC**: AC-5
**REQ**: REQ-F-06, REQ-NF-01, REQ-NF-02

**Preconditions**:
1. Epic branch checked out, `npm install` done

**Steps**:
1. Run `node --test test/*.test.js`
2. Observe the test output for a health-endpoint test
3. Check that all tests pass

**Expected Results**:
- Output includes a passing test for `GET /health`
- `# fail 0` in the summary line
- No new packages in `node_modules` that are not in the original `package.json`

**Pass Criteria**: All tests pass, health test is present
**Fail Criteria**: Any test fails, or health test is absent
**Cleanup**: None
