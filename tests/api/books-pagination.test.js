/**
 * API & Contract Tests — Story 1.1: GET /books pagination and sorting
 * Traces to: REQ-F-01 through REQ-F-09, AC-1 through AC-5
 * Runner: node:test + node:assert + node:http
 */
const { test, before, after, suite } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../../src/store');
const { createApp } = require('../../src/app');

let server;
let baseUrl;

before(() => new Promise((resolve) => {
  store.seed();
  server = createApp().listen(0, () => {
    baseUrl = `http://localhost:${server.address().port}`;
    resolve();
  });
}));

after(() => new Promise((resolve) => server.close(resolve)));

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`${baseUrl}${path}`, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    }).on('error', reject);
  });
}

suite('API contract: GET /books response shape', () => {
  test('returns an object (not array) with total, page, limit, data — AC-1, REQ-F-05', async () => {
    const { status, body } = await get('/books');
    assert.equal(status, 200);
    assert.ok(!Array.isArray(body), 'Response must be an object, not an array');
    assert.ok('total' in body, 'Response must have total');
    assert.ok('page' in body, 'Response must have page');
    assert.ok('limit' in body, 'Response must have limit');
    assert.ok('data' in body, 'Response must have data');
    assert.ok(Array.isArray(body.data), 'data must be an array');
  });

  test('total reflects all books before pagination — REQ-F-05', async () => {
    const { body } = await get('/books?limit=1');
    assert.equal(body.total, 4, 'total must equal all books, not just the page');
    assert.equal(body.data.length, 1);
  });

  test('default values: page=1 limit=20 sort=title order=asc — REQ-F-01 through REQ-F-04', async () => {
    const { body } = await get('/books');
    assert.equal(body.page, 1);
    assert.equal(body.limit, 20);
    // sorted by title asc: Accelerate first
    assert.equal(body.data[0].title, 'Accelerate');
  });
});

suite('API contract: GET /books pagination — AC-2, REQ-F-01, REQ-F-02', () => {
  test('page=1&limit=2 returns first 2 books', async () => {
    const { status, body } = await get('/books?page=1&limit=2');
    assert.equal(status, 200);
    assert.equal(body.page, 1);
    assert.equal(body.limit, 2);
    assert.equal(body.data.length, 2);
    assert.equal(body.total, 4);
  });

  test('page=2&limit=2 returns books 3-4', async () => {
    const { status, body } = await get('/books?page=2&limit=2');
    assert.equal(status, 200);
    assert.equal(body.data.length, 2);
    assert.equal(body.data[0].title, 'Refactoring');
  });

  test('page=999 returns empty data with 200 — AC-4, REQ-F-07', async () => {
    const { status, body } = await get('/books?page=999');
    assert.equal(status, 200);
    assert.deepStrictEqual(body.data, []);
    assert.equal(body.total, 4);
  });
});

suite('API contract: GET /books sorting — AC-3, REQ-F-03, REQ-F-04, REQ-F-06', () => {
  test('sort=title&order=asc (default) — Accelerate first', async () => {
    const { body } = await get('/books?sort=title&order=asc');
    assert.equal(body.data[0].title, 'Accelerate');
  });

  test('sort=title&order=desc — The Pragmatic Programmer first', async () => {
    const { body } = await get('/books?sort=title&order=desc');
    assert.equal(body.data[0].title, 'The Pragmatic Programmer');
  });

  test('sort=author&order=asc — Andrew Hunt first (case-insensitive)', async () => {
    const { body } = await get('/books?sort=author&order=asc');
    assert.equal(body.data[0].author, 'Andrew Hunt');
  });

  test('sort=year&order=desc — 2018 first', async () => {
    const { body } = await get('/books?sort=year&order=desc');
    assert.equal(body.data[0].year, 2018);
  });
});

suite('API contract: GET /books validation — AC-5, REQ-F-08', () => {
  test('sort=invalid → 400 with error field', async () => {
    const { status, body } = await get('/books?sort=invalid');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.length > 0);
  });

  test('order=sideways → 400 with error field', async () => {
    const { status, body } = await get('/books?order=sideways');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string');
  });

  test('page=abc → 400', async () => {
    const { status } = await get('/books?page=abc');
    assert.equal(status, 400);
  });

  test('page=-1 → 400', async () => {
    const { status } = await get('/books?page=-1');
    assert.equal(status, 400);
  });

  test('limit=0 → 400', async () => {
    const { status } = await get('/books?limit=0');
    assert.equal(status, 400);
  });

  test('limit=51 → 400 (cap is 50)', async () => {
    const { status } = await get('/books?limit=51');
    assert.equal(status, 400);
  });

  test('sort=__proto__ → 400 (security: allowlist)', async () => {
    const { status, body } = await get('/books?sort=__proto__');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string');
  });
});
