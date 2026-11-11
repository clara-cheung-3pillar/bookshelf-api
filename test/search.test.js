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

test('GET /books/search matches titles, ignoring case', async () => {
  const { status, body } = await get('/books/search?q=refactor');
  assert.equal(status, 200);
  assert.deepEqual(body.map((book) => book.title), ['Refactoring']);
});

test('GET /books/search matches authors', async () => {
  const { body } = await get('/books/search?q=martin');
  assert.deepEqual(body.map((book) => book.author).sort(), ['Martin Fowler', 'Martin Kleppmann']);
});

test('GET /books/search returns an empty list when nothing matches', async () => {
  const { status, body } = await get('/books/search?q=zzz');
  assert.equal(status, 200);
  assert.deepEqual(body, []);
});

test('GET /books/search without q is a 400', async () => {
  const { status, body } = await get('/books/search');
  assert.equal(status, 400);
  assert.equal(body.error, 'q is required');
});

test('GET /books/search with a blank q is a 400', async () => {
  const { status } = await get('/books/search?q=%20');
  assert.equal(status, 400);
});
