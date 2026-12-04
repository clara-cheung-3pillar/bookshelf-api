# Integration Test Steps: Story 1.2 — GET /books/count Integration Test

## Test Case: TC-TEST-01
**Scenario**: Integration test for GET /books/count is added to test suite  
**Acceptance Criterion**: AC-1

### Test Steps
1. Examine test file directory (e.g., `test/`)
2. **Verify**: A test file exists (e.g., `test/health.test.js` or new test file)
3. **Verify**: The test file contains a test case for GET /books/count
4. **Verify**: Test is named or tagged with "count" or "/books/count"
5. **Verify**: Test file can be executed by `npm test`
6. **Verify**: Test follows the naming and structure patterns of existing tests
7. **Result**: PASS if test exists and is executable; FAIL otherwise

### Verification Method
- File inspection: Check for test case in test suite
- Execution: Run `npm test --silent` and confirm test is listed and executed

### Expected Result
- Test is discoverable and executable via npm test
- Test follows existing patterns (e.g., supertest/Jest style)
- Status: ✅ Test exists and is properly integrated

---

## Test Case: TC-TEST-02
**Scenario**: Test verifies HTTP 200 status code from endpoint  
**Acceptance Criterion**: AC-2

### Test Steps
1. Execute the new integration test for GET /books/count
2. Test sends a GET request to `/books/count`
3. **Verify**: Test assertion checks HTTP status code = 200
4. **Verify**: Test passes when endpoint returns 200
5. **Verify**: Test fails when endpoint returns non-200 status
6. **Result**: PASS if test correctly verifies 200 status; FAIL otherwise

### Test Code Pattern (Example with supertest)
```javascript
it('should return 200 status code', (done) => {
  request(app)
    .get('/books/count')
    .expect(200)
    .end(done);
});
```

### Expected Result
- Test assertion: `.expect(200)` or similar
- Test result: PASS (endpoint returns 200)
- Status: ✅ HTTP 200 is verified

---

## Test Case: TC-TEST-03
**Scenario**: Test verifies response body structure and "count" field type  
**Acceptance Criterion**: AC-3

### Test Steps
1. Execute the integration test for GET /books/count
2. Test sends a GET request to `/books/count`
3. **Verify**: Test assertion checks response body is valid JSON
4. **Verify**: Test assertion checks response has a "count" field
5. **Verify**: Test assertion checks "count" is a number (not string)
6. **Verify**: Test expects response shape: `{"count": <number>}`
7. **Result**: PASS if all structure assertions pass; FAIL otherwise

### Test Code Pattern (Example with supertest + assertion)
```javascript
it('should return JSON with numeric count field', (done) => {
  request(app)
    .get('/books/count')
    .expect(200)
    .expect((res) => {
      if (!res.body.count || typeof res.body.count !== 'number') {
        throw new Error('Response must have numeric count field');
      }
    })
    .end(done);
});
```

### Expected Result
- Response Body: `{"count": 4}`
- Field Type: number (not string "4")
- Status: ✅ JSON structure is correct

---

## Test Case: TC-TEST-04
**Scenario**: Test verifies count value equals store length  
**Acceptance Criterion**: AC-4

### Test Steps
1. Execute the integration test for GET /books/count
2. Test sends a GET request to `/books/count`
3. **Verify**: Test assertion extracts the "count" value
4. **Verify**: Test assertion verifies count = 4 (matches seeded store)
5. **Verify**: Test passes when count matches actual store length
6. **Verify**: Test fails if count does not match store length
7. **Result**: PASS if count accuracy is verified; FAIL otherwise

### Test Code Pattern (Example with supertest + assertion)
```javascript
it('should return accurate book count', (done) => {
  request(app)
    .get('/books/count')
    .expect(200)
    .expect((res) => {
      const expectedCount = 4; // Seeded store size
      if (res.body.count !== expectedCount) {
        throw new Error(`Expected count ${expectedCount}, got ${res.body.count}`);
      }
    })
    .end(done);
});
```

### Expected Result
- Request: GET /books/count
- Response: `{"count": 4}`
- Count Value: 4 (matches seeded BookStore)
- Status: ✅ Count accuracy verified

---

## Test Case: TC-TEST-05
**Scenario**: Full test suite passes (7/7 tests), no existing tests are broken  
**Acceptance Criterion**: AC-5

### Test Steps
1. Run full test suite: `npm test --silent`
2. **Verify**: Test output shows all 7 tests passing
   - Original 6 tests (3 store unit + 3 health endpoint)
   - 1 new test (GET /books/count)
3. **Verify**: No test failures or errors
4. **Verify**: No existing tests are listed as modified or skipped
5. **Verify**: Exit code is 0 (success)
6. **Result**: PASS if all 7 tests pass with exit code 0; FAIL if any test fails

### Execution Command
```bash
npm test --silent
```

### Expected Output
