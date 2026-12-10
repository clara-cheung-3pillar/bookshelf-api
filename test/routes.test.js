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

// Slice 2: POST /books/:id/loans id validation

function post(path, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const options = {
      hostname: 'localhost',
      port: server.address().port,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

test('POST /books/:id/loans returns 400 for id "abc"', async () => {
  const { status, body } = await post('/books/abc/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/:id/loans returns 400 for id "1.5"', async () => {
  const { status, body } = await post('/books/1.5/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/:id/loans returns 400 for id "-1"', async () => {
  const { status, body } = await post('/books/-1/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/:id/loans returns 400 for id "0"', async () => {
  const { status, body } = await post('/books/0/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/:id/loans returns 404 for valid absent id "9999"', async () => {
  const { status, body } = await post('/books/9999/loans', { borrower: 'Alice' });
  assert.equal(status, 404);
  assert.equal(body.error, 'Book not found');
});

// Slice 3: POST /loans/:id/return id validation

test('POST /loans/:id/return returns 400 for id "abc"', async () => {
  const { status, body } = await post('/loans/abc/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/:id/return returns 400 for id "1.5"', async () => {
  const { status, body } = await post('/loans/1.5/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/:id/return returns 400 for id "-1"', async () => {
  const { status, body } = await post('/loans/-1/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/:id/return returns 400 for id "0"', async () => {
  const { status, body } = await post('/loans/0/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/:id/return returns 404 for valid absent id "9999"', async () => {
  const { status, body } = await post('/loans/9999/return', {});
  assert.equal(status, 404);
  assert.equal(body.error, 'Loan not found');
});
