const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../src/store');
const { createApp } = require('../src/app');

let server;
let baseUrl;

before(() => new Promise((resolve) => {
  store.reset();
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

test('GET /books/count returns 0 for an empty shelf', async () => {
  store.reset();
  const { status, body } = await get('/books/count');
  assert.equal(status, 200);
  assert.equal(body.count, 0);
});

test('GET /books/count returns 2 after adding two books', async () => {
  store.reset();
  store.addBook({ title: 'Book A', author: 'Author A', year: 2020 });
  store.addBook({ title: 'Book B', author: 'Author B', year: 2021 });
  const { status, body } = await get('/books/count');
  assert.equal(status, 200);
  assert.equal(body.count, 2);
});
