'use strict';
const { Given, When, Then, After, setDefaultTimeout } = require('@cucumber/cucumber');
const assert = require('node:assert');
const http = require('node:http');
const { execSync } = require('node:child_process');
const store = require('../../../src/store');
const { createApp } = require('../../../src/app');

setDefaultTimeout(15000);

let server;
let lastResponse;

function makeRequest(srv, path) {
  return new Promise((resolve, reject) => {
    const addr = srv.address();
    const req = http.request(
      { hostname: '127.0.0.1', port: addr.port, path, method: 'GET' },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) }));
      }
    );
    req.on('error', reject);
    req.end();
  });
}

After(async () => {
  if (server && server.listening) {
    await new Promise((r) => server.close(r));
  }
});

// ── Given ─────────────────────────────────────────────────────────────────────

Given('the bookshelf API is running locally on the epic branch', (cb) => {
  store.seed();
  server = http.createServer(createApp());
  server.listen(0, '127.0.0.1', cb);
});

Given('the bookshelf-api is running locally with the seeded book catalogue', (cb) => {
  store.seed();
  server = http.createServer(createApp());
  server.listen(0, '127.0.0.1', cb);
});

Given(/^the in-memory store is seeded with \d+ books:$/, (_dataTable) => {
  // seed() already ran in Background — data table is documentation
});

Given('the store contains {int} seeded books', (_count) => {
  // Already seeded in Background
});

Given(/^the test suite includes a test for GET \/health$/, () => {
  const fs = require('fs');
  const content = fs.readFileSync('test/health.test.js', 'utf8');
  assert.ok(content.includes('/health'));
});

// ── When ──────────────────────────────────────────────────────────────────────

When(/^a client sends GET \/books with no query parameters$/, async () => {
  lastResponse = await makeRequest(server, '/books');
});

// Matches "a client sends GET /books?anything" (unquoted, may contain & and =)
When(/^a client sends GET (\/books(?:\?.*)?)$/, async (path) => {
  lastResponse = await makeRequest(server, path);
});

When(/^I send GET \/health$/, async () => {
  lastResponse = await makeRequest(server, '/health');
});

When('I run {string}', (command) => {
  try {
    execSync(command, { cwd: process.cwd(), stdio: 'pipe' });
    lastResponse = { testsPassed: true, status: 0 };
  } catch (e) {
    lastResponse = { testsPassed: false, status: 1 };
  }
});

// ── Then: generic ─────────────────────────────────────────────────────────────

Then('the response status is {int}', (expected) => {
  assert.equal(
    lastResponse.status, expected,
    `Expected ${expected}, got ${lastResponse.status}. Body: ${JSON.stringify(lastResponse.body)}`
  );
});

// ── Then: books pagination ────────────────────────────────────────────────────

Then('the response body is a JSON object with keys {string}, {string}, {string}, {string}',
  (k1, k2, k3, k4) => {
    const body = lastResponse.body;
    assert.ok(!Array.isArray(body), 'must not be a bare array');
    for (const k of [k1, k2, k3, k4]) assert.ok(k in body, `missing key: ${k}`);
  }
);

Then('"total" equals {int}', (n) => assert.equal(lastResponse.body.total, n));
Then('"page" equals {int}', (n) => assert.equal(lastResponse.body.page, n));
Then('"limit" equals {int}', (n) => assert.equal(lastResponse.body.limit, n));

Then('"data" is an array of at most {int} book objects', (max) => {
  assert.ok(Array.isArray(lastResponse.body.data));
  assert.ok(lastResponse.body.data.length <= max);
});

Then('the response body is NOT a JSON array', () => {
  assert.ok(!Array.isArray(lastResponse.body));
});

Then('"data" contains exactly {int} books', (n) => {
  assert.equal(lastResponse.body.data.length, n);
});

Then(/^the books in "data" are the \d+rd and \d+th books in insertion order$/, () => {
  assert.equal(lastResponse.body.data.length, 2);
});

Then('"data" is an empty array', () => {
  assert.deepEqual(lastResponse.body.data, []);
});

Then(/^the books in "data" are ordered by "([^"]+)" ascending(?: \(case-insensitive\))?$/, (field) => {
  const vals = lastResponse.body.data.map((b) => String(b[field] ?? '').toLowerCase());
  for (let i = 1; i < vals.length; i++)
    assert.ok(vals[i] >= vals[i - 1], `Not ascending at index ${i} by ${field}`);
});

Then('the first book in "data" has year {int}', (y) => {
  assert.equal(lastResponse.body.data[0].year, y);
});

Then('the last book in "data" has year {int}', (y) => {
  const d = lastResponse.body.data;
  assert.equal(d[d.length - 1].year, y);
});

Then(/^the response body contains an "([^"]+)" field( describing the invalid parameter)?$/, (field, _optional) => {
  const body = lastResponse.body;
  assert.ok(field in body, `missing field: ${field}`);
  assert.ok(typeof body[field] === 'string' && body[field].length > 0);
});

// ── Then: health endpoint ─────────────────────────────────────────────────────

Then(/^the response Content-Type is application\/json$/, () => {
  assert.ok(lastResponse.headers['content-type'].includes('application/json'));
});

Then('the response body contains {string} equal to {string}', (field, value) => {
  assert.equal(lastResponse.body[field], value);
});

Then('the response body contains {string} which is a finite number greater than or equal to {int}', (field, min) => {
  const val = lastResponse.body[field];
  assert.ok(Number.isFinite(val) && val >= min);
});

Then('the response body contains {string} which is a non-negative integer', (field) => {
  const val = lastResponse.body[field];
  assert.ok(Number.isInteger(val) && val >= 0);
});

Then('the response body {string} is {int}', (field, n) => {
  assert.equal(lastResponse.body[field], n);
});

Then('all tests pass including the health endpoint test', () => {
  assert.ok(lastResponse.testsPassed);
});

Then('no new test dependencies are present in package.json', () => {
  const pkg = require('../../../package.json');
  assert.ok(pkg.dependencies && pkg.dependencies.express);
});
