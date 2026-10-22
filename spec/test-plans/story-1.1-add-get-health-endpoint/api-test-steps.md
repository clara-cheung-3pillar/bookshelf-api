# API Test Steps — Story 1.1: Add GET /health endpoint

**System Under Test**: bookshelf-api running locally on `epic/health-endpoint` branch (merged PR)
**Base URL**: http://localhost:3000

---

## TC-API-01 — GET /health: happy path — 200 + correct body shape

**AC**: AC-1, AC-2
**REQ**: REQ-F-01, REQ-F-02, REQ-F-03

**Preconditions**: Server running with default seed

**Steps**:
1. Send `GET /health` with no headers or body
2. Record status code, Content-Type, and body

**Expected Results**:
- Status: `200 OK`
- Content-Type: `application/json` (or `application/json; charset=utf-8`)
- Body: `{ "status": "ok", "uptimeSeconds": <number>, "bookCount": <integer> }`
- No extra envelope, no `error` field

**Pass Criteria**: Status 200, body parseable JSON with all three fields
**Fail Criteria**: Any other status; body missing a field or not JSON
**Cleanup**: None

---

## TC-API-02 — uptimeSeconds field type and range

**AC**: AC-3
**REQ**: REQ-F-04

**Preconditions**: Server has been running for at least 1 second

**Steps**:
1. Send `GET /health`
2. Parse the response body
3. Check `typeof uptimeSeconds` and its value

**Expected Results**:
- `uptimeSeconds` is a JavaScript number (not a string)
- `uptimeSeconds` is finite (not `Infinity`, not `NaN`)
- `uptimeSeconds` is > 0 after the server has been up for at least 1 second

**Pass Criteria**: Number, finite, > 0
**Fail Criteria**: String type, NaN, Infinity, or negative value
**Cleanup**: None

---

## TC-API-03 — bookCount matches store contents

**AC**: AC-4
**REQ**: REQ-F-05

**Preconditions**: Server running with default seed (4 books)

**Steps**:
1. Send `GET /health`; record `bookCount` from the body
2. Send `GET /books`; record the length of the returned array

**Expected Results**:
- `bookCount` from `/health` equals the length of the array from `/books`
- With default seed: both equal `4`

**Pass Criteria**: Values match
**Fail Criteria**: Values differ
**Cleanup**: None

---

## TC-API-04 — No authentication or special headers required

**AC**: AC-1 (no auth)
**REQ**: REQ-NF-03

**Steps**:
1. Send `GET /health` with no Authorization header and no special request headers

**Expected Results**:
- Status: `200 OK` (not 401 or 403)

**Pass Criteria**: 200 returned without auth
**Fail Criteria**: 401 or 403
**Cleanup**: None
