const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../src/store');
const { createApp } = require('../src/app');

let server;
let baseUrl;

before(() => new Promise((resolve) => {
  server = createApp().listen(0, () => {
    baseUrl = `http://localhost:${server.address().port}`;
    resolve();
  });
}));

after(() => new Promise((resolve) => server.close(resolve)));

beforeEach(() => store.seed());

function request(method, path, payload) {
  return new Promise((resolve, reject) => {
    const data = payload ? JSON.stringify(payload) : null;
    const req = http.request(`${baseUrl}${path}`, {
      method,
      headers: data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {},
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

test('GET /books/latest returns 200 with the full newest book (AC-1)', async () => {
  const { status, body } = await request('GET', '/books/latest');
  assert.equal(status, 200);
  assert.deepEqual(body, store.getBook(4));
  assert.equal(body.title, 'Accelerate');
});

test('GET /books/latest returns the book just created by POST /books (AC-2)', async () => {
  const created = await request('POST', '/books', { title: 'Team Topologies', author: 'Matthew Skelton' });
  assert.equal(created.status, 201);
  const { status, body } = await request('GET', '/books/latest');
  assert.equal(status, 200);
  assert.equal(body.id, created.body.id);
  assert.deepEqual(body, created.body);
});

test('GET /books/latest returns 404 { error: "No books" } when the store is empty (AC-3)', async (t) => {
  t.mock.method(store, 'listBooks', () => []);
  const { status, body } = await request('GET', '/books/latest');
  assert.equal(status, 404);
  assert.deepEqual(body, { error: 'No books' });
});

test('/books/latest is not captured by /books/:id, and existing routes are unchanged (AC-4)', async () => {
  const latest = await request('GET', '/books/latest');
  assert.equal(latest.status, 200);
  assert.equal(latest.body.error, undefined);

  const one = await request('GET', '/books/1');
  assert.equal(one.status, 200);
  assert.equal(one.body.id, 1);

  const list = await request('GET', '/books');
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 4);

  const missing = await request('GET', '/books/999');
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { error: 'Book not found' });
});
