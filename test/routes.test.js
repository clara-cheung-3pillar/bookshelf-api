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

// Slice 1: GET /books/:id id validation

test('GET /books/:id returns 400 for id "abc"', async () => {
  const { status, body } = await get('/books/abc');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/:id returns 400 for id "1.5"', async () => {
  const { status, body } = await get('/books/1.5');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/:id returns 400 for id "-1"', async () => {
  const { status, body } = await get('/books/-1');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/:id returns 400 for id "0"', async () => {
  const { status, body } = await get('/books/0');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/:id returns 404 for valid absent id "9999"', async () => {
  const { status, body } = await get('/books/9999');
  assert.equal(status, 404);
  assert.equal(body.error, 'Book not found');
});
