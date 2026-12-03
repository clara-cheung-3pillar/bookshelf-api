# Automated Test Cases: Health Check Endpoint

**Story**: 1.1 — Add GET /health Endpoint  
**Test Plan**: automated  
**Framework**: node:test + node:assert  
**Run Command**: `npm test --silent`  

---

## Test Cases

### TC-AUTO-01: Health Endpoint Route is Registered
**Acceptance Criteria**: AC-1  
**Purpose**: Verify that the GET /health route is registered in the Express application.

**Test Code Style**:
```javascript
test('GET /health route is registered', async (t) => {
  const response = await request(app).get('/health');
  assert(response.ok, 'GET /health should respond with status 200');
});
```

**Expected Outcome**: The endpoint responds to a GET request without throwing a 404 error.

---

### TC-AUTO-02: Health Endpoint Returns HTTP 200
**Acceptance Criteria**: AC-2  
**Purpose**: Verify that the endpoint returns HTTP status code 200 OK.

**Test Code Style**:
```javascript
test('GET /health returns HTTP 200 status', async (t) => {
  const response = await request(app).get('/health');
  assert.strictEqual(response.status, 200, 'Response status should be exactly 200');
});
```

**Expected Outcome**: HTTP status code is 200; not 201, 202, or any other code.

---

### TC-AUTO-03: Health Endpoint Returns JSON Response Body
**Acceptance Criteria**: AC-3  
**Purpose**: Verify that the endpoint returns a JSON response with the correct structure and values.

**Test Code Style**:
```javascript
test('GET /health returns JSON body {"status": "ok"}', async (t) => {
  const response = await request(app).get('/health');
  assert.strictEqual(response.type, 'application/json', 'Content-Type should be application/json');
  assert.deepStrictEqual(response.body, { status: 'ok' }, 'Response body should match {"status": "ok"}');
});
```

**Expected Outcome**: Response body is a JSON object with field "status" having the exact value "ok"; no extra fields, no typos.

---

### TC-AUTO-04: Health Endpoint Requires No Authentication
**Acceptance Criteria**: AC-4  
**Purpose**: Verify that an unauthenticated client can call the endpoint and receive a 200 response.

**Test Code Style**:
```javascript
test('GET /health does not require authentication', async (t) => {
  const response = await request(app)
    .get('/health')
    .set('Authorization', '') // Explicitly no auth header
    .expect(200);
  assert.deepStrictEqual(response.body, { status: 'ok' }, 'Public endpoint should return full response');
});
```

**Expected Outcome**: Even without credentials or auth headers, the endpoint returns 200 and full response body.

---

### TC-AUTO-05: Health Endpoint Returns Consistent Response
**Acceptance Criteria**: AC-5 (via repeated test execution)  
**Purpose**: Verify that multiple calls to the endpoint return the same response (consistency and idempotence).

**Test Code Style**:
```javascript
test('GET /health returns consistent response on repeated calls', async (t) => {
  const response1 = await request(app).get('/health');
  const response2 = await request(app).get('/health');
  assert.strictEqual(response1.status, 200, 'First call: status should be 200');
  assert.deepStrictEqual(response1.body, { status: 'ok' }, 'First call: body should match');
  assert.strictEqual(response2.status, 200, 'Second call: status should be 200');
  assert.deepStrictEqual(response2.body, { status: 'ok' }, 'Second call: body should match');
  assert.deepStrictEqual(response1.body, response2.body, 'Responses should be identical');
});
```

**Expected Outcome**: Multiple calls return the same HTTP 200 status and {"status": "ok"} body.

---

## Test Execution Instructions

1. **Setup**: Ensure the Express app is imported in `test/health.test.js` and test framework is configured per repository style.

2. **Run Tests**:
   ```bash
   npm test --silent
   ```

3. **Verify All Automated Tests Pass**:
   - All 5 test cases (TC-AUTO-01 through TC-AUTO-05) should pass.
   - No errors, failures, or skipped tests.
   - Console output should show "5 passed" or equivalent.

4. **Coverage**: Run coverage check if applicable to the repository:
   ```bash
   npm test -- --coverage
   ```
   - New code (src/app.js health route handler) should have 100% coverage.

## Test Dependencies

- **supertest** (or equivalent HTTP client for testing): Use as already configured in the repository.
- **node:test**: Built-in; no installation needed.
- **node:assert**: Built-in; no installation needed.

## Notes

- All test cases use concrete, checkable values (e.g., `{ status: 'ok' }`, status code 200) as required by the specification.
- Tests are isolated and can run in any order.
- No external service or database setup required.
- Tests follow the repository's existing test style and conventions.

## Assumptions

- The Express app is exported from `src/app.js` for testing.
- Test framework supports async/await syntax (node:test does, Node.js 20+).
- HTTP client for testing (e.g., supertest) is already installed and configured in the repository.
