const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../src/store');
const { createApp } = require('../src/app');

// Helper: make an HTTP request to the test server
function request(server, path) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const options = {
      hostname: '127.0.0.1',
      port: addr.port,
      path,
      method: 'GET',
    };
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        resolve({ status: res.statusCode, body: JSON.parse(body) });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

let server;
beforeEach((t, done) => {
  store.seed();
  const app = createApp();
  server = http.createServer(app);
  server.listen(0, '127.0.0.1', done);
});

// afterEach is not in node:test; close in each test or use a suite
function closeServer() {
  return new Promise((resolve) => server.close(resolve));
}

// ── existing store-level tests ────────────────────────────────────────────────

test('lists the seeded books', async () => {
  assert.equal(store.listBooks().length, 4);
  await closeServer();
});

test('lends an available book once', async () => {
  const first = store.lend(1, 'sam');
  assert.ok(first.loan);
  assert.equal(store.lend(1, 'alex').error, 'unavailable');
  await closeServer();
});

test('returning a loan makes the book available again', async () => {
  const { loan } = store.lend(2, 'sam');
  store.giveBack(loan.id);
  assert.equal(store.getBook(2).available, true);
  await closeServer();
});

// ── AC-1: default response shape ─────────────────────────────────────────────

test('GET /books default returns envelope with data, total, page, limit (AC-1)', async () => {
  const { status, body } = await request(server, '/books');
  assert.equal(status, 200);
  assert.ok(Array.isArray(body.data), 'body.data must be an array');
  assert.equal(typeof body.total, 'number');
  assert.equal(typeof body.page, 'number');
  assert.equal(typeof body.limit, 'number');
  assert.equal(body.total, 4);
  assert.equal(body.page, 1);
  assert.equal(body.limit, 10);
  assert.ok(body.data.length <= 10);
  await closeServer();
});

test('GET /books response is NOT a bare array (AC-1)', async () => {
  const { body } = await request(server, '/books');
  assert.ok(!Array.isArray(body), 'response must not be a bare array');
  await closeServer();
});

// ── AC-2: pagination slicing ──────────────────────────────────────────────────

test('GET /books?page=2&limit=2 returns correct slice (AC-2)', async () => {
  const { status, body } = await request(server, '/books?page=2&limit=2');
  assert.equal(status, 200);
  assert.equal(body.data.length, 2);
  assert.equal(body.total, 4);
  assert.equal(body.page, 2);
  assert.equal(body.limit, 2);
  await closeServer();
});

test('GET /books beyond last page returns empty data with correct total (AC-2)', async () => {
  const { status, body } = await request(server, '/books?page=99&limit=10');
  assert.equal(status, 200);
  assert.deepEqual(body.data, []);
  assert.equal(body.total, 4);
  await closeServer();
});

// ── AC-3: sort ascending ──────────────────────────────────────────────────────

test('GET /books?sort=title returns books sorted by title asc (AC-3)', async () => {
  const { status, body } = await request(server, '/books?sort=title');
  assert.equal(status, 200);
  const titles = body.data.map((b) => b.title);
  const sorted = [...titles].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  assert.deepEqual(titles, sorted);
  await closeServer();
});

test('GET /books?sort=author returns books sorted by author asc (AC-3)', async () => {
  const { status, body } = await request(server, '/books?sort=author');
  assert.equal(status, 200);
  const authors = body.data.map((b) => b.author);
  const sorted = [...authors].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  assert.deepEqual(authors, sorted);
  await closeServer();
});

test('GET /books?sort=year returns books sorted by year asc (AC-3)', async () => {
  const { status, body } = await request(server, '/books?sort=year');
  assert.equal(status, 200);
  const years = body.data.map((b) => b.year);
  for (let i = 1; i < years.length; i++) {
    assert.ok(years[i] >= years[i - 1], `year[${i}] should be >= year[${i-1}]`);
  }
  await closeServer();
});

// ── AC-4: sort descending ─────────────────────────────────────────────────────

test('GET /books?sort=year&order=desc returns books with highest year first (AC-4)', async () => {
  const { status, body } = await request(server, '/books?sort=year&order=desc');
  assert.equal(status, 200);
  const years = body.data.map((b) => b.year);
  assert.equal(years[0], 2018);
  assert.equal(years[years.length - 1], 1999);
  for (let i = 1; i < years.length; i++) {
    assert.ok(years[i] <= years[i - 1], `year[${i}] should be <= year[${i-1}]`);
  }
  await closeServer();
});

// ── AC-5: invalid params → 400 ───────────────────────────────────────────────

test('GET /books?sort=isbn returns 400 (AC-5)', async () => {
  const { status, body } = await request(server, '/books?sort=isbn');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
  await closeServer();
});

test('GET /books?page=0 returns 400 (AC-5)', async () => {
  const { status, body } = await request(server, '/books?page=0');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string');
  await closeServer();
});

test('GET /books?limit=-1 returns 400 (AC-5)', async () => {
  const { status, body } = await request(server, '/books?limit=-1');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string');
  await closeServer();
});

test('GET /books?order=sideways returns 400 (AC-5)', async () => {
  const { status, body } = await request(server, '/books?order=sideways');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string');
  await closeServer();
});
