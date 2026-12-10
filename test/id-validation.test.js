const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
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

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`${baseUrl}${path}`, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    }).on('error', reject);
  });
}

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const url = new URL(`${baseUrl}${path}`);
    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(raw) }));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// --- GET /books/:id ---

test('GET /books/abc returns 400', async () => {
  const { status, body } = await get('/books/abc');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/1.5 returns 400', async () => {
  const { status, body } = await get('/books/1.5');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/-1 returns 400', async () => {
  const { status, body } = await get('/books/-1');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/0 returns 400', async () => {
  const { status, body } = await get('/books/0');
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('GET /books/9999 returns 404', async () => {
  const { status } = await get('/books/9999');
  assert.equal(status, 404);
});

// --- POST /books/:id/loans ---

test('POST /books/abc/loans returns 400', async () => {
  const { status, body } = await post('/books/abc/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/1.5/loans returns 400', async () => {
  const { status, body } = await post('/books/1.5/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/-1/loans returns 400', async () => {
  const { status, body } = await post('/books/-1/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/0/loans returns 400', async () => {
  const { status, body } = await post('/books/0/loans', { borrower: 'Alice' });
  assert.equal(status, 400);
  assert.equal(body.error, 'book id must be a positive whole number');
});

test('POST /books/9999/loans returns 404', async () => {
  const { status } = await post('/books/9999/loans', { borrower: 'Alice' });
  assert.equal(status, 404);
});

// --- POST /loans/:id/return ---

test('POST /loans/abc/return returns 400', async () => {
  const { status, body } = await post('/loans/abc/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/1.5/return returns 400', async () => {
  const { status, body } = await post('/loans/1.5/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/-1/return returns 400', async () => {
  const { status, body } = await post('/loans/-1/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/0/return returns 400', async () => {
  const { status, body } = await post('/loans/0/return', {});
  assert.equal(status, 400);
  assert.equal(body.error, 'loan id must be a positive whole number');
});

test('POST /loans/9999/return returns 404', async () => {
  const { status } = await post('/loans/9999/return', {});
  assert.equal(status, 404);
});
