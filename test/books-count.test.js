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

test('GET /books/count returns 200 with exactly { count: <number> } (AC-1)', async () => {
  const { status, body } = await request('GET', '/books/count');
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body), ['count']);
  assert.equal(typeof body.count, 'number');
});

test('GET /books/count equals the number of books in the store (AC-2)', async () => {
  const { body } = await request('GET', '/books/count');
  assert.equal(body.count, 4);
  assert.equal(body.count, store.listBooks().length);
});

test('GET /books/count increases by 1 after POST /books (AC-3)', async () => {
  const before = (await request('GET', '/books/count')).body.count;
  const created = await request('POST', '/books', { title: 'Team Topologies', author: 'Matthew Skelton' });
  assert.equal(created.status, 201);
  const afterAdd = (await request('GET', '/books/count')).body.count;
  assert.equal(afterAdd, before + 1);
});

test('/books/count is not captured by /books/:id, and existing routes are unchanged (AC-4)', async () => {
  const count = await request('GET', '/books/count');
  assert.equal(count.status, 200);
  assert.equal(count.body.error, undefined);

  const one = await request('GET', '/books/1');
  assert.equal(one.status, 200);
  assert.equal(one.body.id, 1);

  const list = await request('GET', '/books');
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 4);

  const missing = await request('GET', '/books/999');
  assert.equal(missing.status, 404);
});
