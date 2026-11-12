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

function request(method, path) {
  return new Promise((resolve, reject) => {
    const req = http.request(`${baseUrl}${path}`, { method }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, raw: body, body: body ? JSON.parse(body) : null }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('store.removeBook removes an available book', () => {
  assert.ok(store.removeBook(1).book);
  assert.equal(store.getBook(1), null);
  assert.equal(store.listBooks().length, 3);
});

test('store.removeBook reports not_found for an unknown id', () => {
  assert.equal(store.removeBook(999).error, 'not_found');
  assert.equal(store.listBooks().length, 4);
});

test('store.removeBook refuses a book on loan', () => {
  store.lend(2, 'sam');
  assert.equal(store.removeBook(2).error, 'on_loan');
  assert.ok(store.getBook(2));
});

test('DELETE /books/:id returns 204 with no body, then GET returns 404 (AC-1)', async () => {
  const del = await request('DELETE', '/books/1');
  assert.equal(del.status, 204);
  assert.equal(del.raw, '');
  const get = await request('GET', '/books/1');
  assert.equal(get.status, 404);
  assert.equal(get.body.error, 'Book not found');
});

test('DELETE /books/:id returns 404 Book not found for an unknown book (AC-2)', async () => {
  const { status, body } = await request('DELETE', '/books/999');
  assert.equal(status, 404);
  assert.equal(body.error, 'Book not found');
});

test('DELETE /books/:id returns 409 for a book on loan and keeps it (AC-3)', async () => {
  store.lend(3, 'alex');
  const { status, body } = await request('DELETE', '/books/3');
  assert.equal(status, 409);
  assert.equal(typeof body.error, 'string');
  assert.ok(body.error.length > 0);
  const get = await request('GET', '/books/3');
  assert.equal(get.status, 200);
});

test('GET /health bookCount drops by one after a removal (AC-4)', async () => {
  const before = (await request('GET', '/health')).body.bookCount;
  await request('DELETE', '/books/4');
  const afterCount = (await request('GET', '/health')).body.bookCount;
  assert.equal(afterCount, before - 1);
});
