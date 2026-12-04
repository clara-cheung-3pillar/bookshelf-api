const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../src/store');
const { createApp } = require('../src/app');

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

test('GET /health returns 200 with status ok (AC-1, AC-2)', async () => {
  const { status, body } = await get('/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('GET /health body.uptimeSeconds is a finite non-negative number (AC-3)', async () => {
  const { body } = await get('/health');
  assert.equal(typeof body.uptimeSeconds, 'number');
  assert.ok(isFinite(body.uptimeSeconds));
  assert.ok(body.uptimeSeconds >= 0);
});

test('GET /health body.bookCount equals store length (AC-4)', async () => {
  const { body } = await get('/health');
  assert.equal(body.bookCount, store.listBooks().length);
});

test('GET /books/count returns 200 with count of books', async () => {
  const { status, body } = await get('/books/count');
  assert.equal(status, 200);
  assert.equal(typeof body.count, 'number');
  assert.equal(body.count, store.listBooks().length);
});
