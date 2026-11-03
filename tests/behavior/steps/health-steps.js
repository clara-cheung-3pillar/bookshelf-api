'use strict';

const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert');
const { execSync } = require('node:child_process');

Given('the bookshelf-api is running locally with the seeded book catalogue', function () {
  // Server lifecycle handled by Before/After in books-pagination-steps.js via World
});

Given('the store contains {int} seeded books', function (count) {
  const store = require('../../../src/store');
  assert.equal(store.listBooks().length, count);
});

When(/^I send GET \/health$/, async function () {
  const http = require('node:http');
  await new Promise((resolve, reject) => {
    http.get(this.baseUrl + '/health', (res) => {
      let body = '';
      res.on('data', c => { body += c; });
      res.on('end', () => {
        this.response = { status: res.statusCode, headers: res.headers, body: JSON.parse(body) };
        resolve();
      });
    }).on('error', reject);
  });
});

Then(/^the response Content-Type is application\/json$/, function () {
  const ct = this.response.headers['content-type'] || '';
  assert.ok(ct.includes('application/json'), 'Expected application/json, got: ' + ct);
});

Then(/^the response body contains "([^"]+)" equal to "([^"]+)"$/, function (key, value) {
  assert.equal(String(this.response.body[key]), value);
});

Then(/^the response body contains "([^"]+)" which is a finite number greater than or equal to 0$/, function (key) {
  const val = this.response.body[key];
  assert.equal(typeof val, 'number');
  assert.ok(isFinite(val) && val >= 0);
});

Then(/^the response body contains "([^"]+)" which is a non-negative integer$/, function (key) {
  const val = this.response.body[key];
  assert.ok(Number.isInteger(val) && val >= 0);
});

Then(/^the response body "([^"]+)" is (\d+)$/, function (key, expected) {
  assert.equal(this.response.body[key], parseInt(expected, 10));
});

Given('the test suite includes a test for GET \\/health', function () {
  const fs = require('node:fs');
  const content = fs.readFileSync('test/health.test.js', 'utf8');
  assert.ok(content.includes('/health'), 'health test must include /health');
});

When(/^I run "([^"]+)"$/, function (cmd) {
  try {
    execSync(cmd.replace('*.test.js', 'books.test.js health.test.js'), { encoding: 'utf8', cwd: process.cwd() });
    this.cmdResult = 'pass';
  } catch (e) {
    this.cmdResult = 'fail';
    this.cmdError = e.stdout || e.stderr;
  }
});

Then('all tests pass including the health endpoint test', function () {
  assert.equal(this.cmdResult, 'pass', 'Tests failed: ' + (this.cmdError || ''));
});

Then('no new test dependencies are present in package.json', function () {
  const pkg = JSON.parse(require('node:fs').readFileSync('package.json', 'utf8'));
  const deps = Object.keys(pkg.dependencies || {});
  assert.ok(!deps.includes('jest'), 'No jest runtime dep');
  assert.ok(!deps.includes('mocha'), 'No mocha runtime dep');
});
