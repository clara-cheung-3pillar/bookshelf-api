'use strict';
/**
 * API & Contract tests for GET /books (Story 1.1 — pagination + sorting)
 * Runs against a locally started test server.
 * Location: tests/api/ (per directory-structure.md rule 4b)
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../../src/store');
const { createApp } = require('../../src/app');

let server;

before((done) => {
  store.seed();
  server = http.createServer(createApp());
  server.listen(0, '127.0.0.1', done);
});

after((done) => {
  server.close(done);
});

function get(path) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request(
      { hostname: '127.0.0.1', port: addr.port, path, method: 'GET' },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () =>
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) })
        );
      }
    );
    req.on('error', reject);
    req.end();
  });
}

// ── Functional / Happy Path ───────────────────────────────────────────────────

test('[API] GET /books — 200 with correct response envelope', async () => {
  const { status, body } = await get('/books');
  assert.equal(status, 200);
  assert.ok(Array.isArray(body.data), 'data must be an array');
  assert.equal(typeof body.total, 'number');
  assert.equal(typeof body.page, 'number');
  assert.equal(typeof body.limit, 'number');
  assert.equal(body.total, 4);
  assert.equal(body.page, 1);
  assert.equal(body.limit, 10);
});

test('[API] GET /books — response is not a bare array', async () => {
  const { body } = await get('/books');
  assert.ok(!Array.isArray(body));
});

test('[API] GET /books — each book object has required fields', async () => {
  const { body } = await get('/books');
  for (const book of body.data) {
    assert.ok('id' in book);
    assert.ok('title' in book);
    assert.ok('author' in book);
    assert.ok('available' in book);
  }
});

// ── Response Code Validation ──────────────────────────────────────────────────

test('[API] GET /books?page=0 — 400', async () => {
  const { status } = await get('/books?page=0');
  assert.equal(status, 400);
});

test('[API] GET /books?limit=-5 — 400', async () => {
  const { status } = await get('/books?limit=-5');
  assert.equal(status, 400);
});

test('[API] GET /books?sort=isbn — 400', async () => {
  const { status } = await get('/books?sort=isbn');
  assert.equal(status, 400);
});

test('[API] GET /books?order=random — 400', async () => {
  const { status } = await get('/books?order=random');
  assert.equal(status, 400);
});

// ── Authorization (N/A — endpoint is public, no auth model) ──────────────────
// N/A: GET /books has no authentication/authorization scheme

// ── Error Response Validation ─────────────────────────────────────────────────

test('[API] Error response has "error" field (string)', async () => {
  const { status, body } = await get('/books?sort=isbn');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string', 'error must be a string');
  assert.ok(body.error.length > 0, 'error must not be empty');
});

test('[API] No stack trace in error response', async () => {
  const { body } = await get('/books?sort=isbn');
  const bodyStr = JSON.stringify(body);
  assert.ok(!bodyStr.includes('at Object.'), 'must not contain stack trace');
  assert.ok(!bodyStr.includes('node:'), 'must not leak Node internals');
});

// ── Request Validation (required fields, data types, enums) ──────────────────

test('[API] page must be a positive integer — string rejected', async () => {
  const { status } = await get('/books?page=abc');
  assert.equal(status, 400);
});

test('[API] limit must be a positive integer — string rejected', async () => {
  const { status } = await get('/books?limit=xyz');
  assert.equal(status, 400);
});

test('[API] sort enum enforced — only title/author/year allowed', async () => {
  for (const invalid of ['isbn', 'price', 'id', 'available']) {
    const { status } = await get(`/books?sort=${invalid}`);
    assert.equal(status, 400, `Expected 400 for sort=${invalid}`);
  }
  for (const valid of ['title', 'author', 'year']) {
    const { status } = await get(`/books?sort=${valid}`);
    assert.equal(status, 200, `Expected 200 for sort=${valid}`);
  }
});

test('[API] order enum enforced — only asc/desc allowed', async () => {
  for (const invalid of ['ascending', 'descending', 'random', '1']) {
    const { status } = await get(`/books?order=${invalid}`);
    assert.equal(status, 400, `Expected 400 for order=${invalid}`);
  }
  for (const valid of ['asc', 'desc']) {
    const { status } = await get(`/books?order=${valid}`);
    assert.equal(status, 200, `Expected 200 for order=${valid}`);
  }
});

// ── Contract / Schema Validation ──────────────────────────────────────────────

test('[API] response schema: data is array of books matching Book schema', async () => {
  const { body } = await get('/books');
  for (const book of body.data) {
    assert.ok(Number.isInteger(book.id) && book.id > 0, 'id must be positive integer');
    assert.ok(typeof book.title === 'string', 'title must be string');
    assert.ok(typeof book.author === 'string', 'author must be string');
    assert.ok(typeof book.available === 'boolean', 'available must be boolean');
    // year is optional
    if (book.year !== undefined) {
      assert.ok(typeof book.year === 'number', 'year must be number when present');
    }
  }
});

test('[API] response schema: total/page/limit are non-negative integers', async () => {
  const { body } = await get('/books');
  assert.ok(Number.isInteger(body.total) && body.total >= 0);
  assert.ok(Number.isInteger(body.page) && body.page >= 1);
  assert.ok(Number.isInteger(body.limit) && body.limit >= 1);
});

test('[API] pagination contract: total is unchanged by page/limit', async () => {
  const { body: page1 } = await get('/books?page=1&limit=2');
  const { body: page2 } = await get('/books?page=2&limit=2');
  assert.equal(page1.total, page2.total, 'total must be consistent across pages');
  assert.equal(page1.total, 4);
});

test('[API] sorting contract: sort=title produces alphabetically ordered response', async () => {
  const { body } = await get('/books?sort=title');
  const titles = body.data.map((b) => b.title);
  const sorted = [...titles].sort();
  assert.deepEqual(titles, sorted);
});
