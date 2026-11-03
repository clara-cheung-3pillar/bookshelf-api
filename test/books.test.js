const { test, before, after, beforeEach, suite } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../src/store');
const { createApp } = require('../src/app');

// ── Unit tests for the store layer ───────────────────────────────────────────

suite('store unit tests', () => {
  beforeEach(() => store.seed());

  test('lists the seeded books', () => {
    assert.equal(store.listBooks().length, 4);
  });

  test('lends an available book once', () => {
    const first = store.lend(1, 'sam');
    assert.ok(first.loan);
    assert.equal(store.lend(1, 'alex').error, 'unavailable');
  });

  test('returning a loan makes the book available again', () => {
    const { loan } = store.lend(2, 'sam');
    store.giveBack(loan.id);
    assert.equal(store.getBook(2).available, true);
  });

  // queryBooks unit tests

  test('queryBooks: default response shape (AC-1)', () => {
    const result = store.queryBooks();
    assert.deepStrictEqual(Object.keys(result).sort(), ['data', 'limit', 'page', 'total']);
    assert.equal(result.total, 4);
    assert.equal(result.page, 1);
    assert.equal(result.limit, 20);
    assert.equal(result.data.length, 4);
  });

  test('queryBooks: default sort is title ascending (AC-1)', () => {
    const { data } = store.queryBooks();
    assert.equal(data[0].title, 'Accelerate');
    assert.equal(data[3].title, 'The Pragmatic Programmer');
  });

  test('queryBooks: pagination page 2 limit 2 (AC-2)', () => {
    const result = store.queryBooks({ page: 2, limit: 2 });
    assert.equal(result.total, 4);
    assert.equal(result.page, 2);
    assert.equal(result.limit, 2);
    assert.equal(result.data.length, 2);
    // page 2 of title-asc: Refactoring, The Pragmatic Programmer
    assert.equal(result.data[0].title, 'Refactoring');
    assert.equal(result.data[1].title, 'The Pragmatic Programmer');
  });

  test('queryBooks: sort=author order=asc (AC-3)', () => {
    const { data } = store.queryBooks({ sort: 'author', order: 'asc' });
    assert.equal(data[0].author, 'Andrew Hunt');
    assert.equal(data[3].author, 'Nicole Forsgren');
  });

  test('queryBooks: sort=year order=desc (AC-3)', () => {
    const { data } = store.queryBooks({ sort: 'year', order: 'desc' });
    assert.equal(data[0].year, 2018);
    assert.equal(data[1].year, 2017);
  });

  test('queryBooks: out-of-range page returns empty data array (AC-4)', () => {
    const result = store.queryBooks({ page: 999 });
    assert.equal(result.total, 4);
    assert.equal(result.page, 999);
    assert.deepStrictEqual(result.data, []);
  });

  test('queryBooks: listBooks() is still unchanged (REQ-NF-03)', () => {
    const books = store.listBooks();
    assert.equal(books.length, 4);
    // listBooks returns an array (not an object)
    assert.ok(Array.isArray(books));
  });
});

// ── HTTP integration tests for GET /books ────────────────────────────────────

suite('GET /books HTTP tests', () => {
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

  test('AC-1: default response is an object with total/page/limit/data', async () => {
    const { status, body } = await get('/books');
    assert.equal(status, 200);
    assert.equal(typeof body, 'object');
    assert.ok(!Array.isArray(body), 'body must be an object, not an array');
    assert.equal(body.total, 4);
    assert.equal(body.page, 1);
    assert.equal(body.limit, 20);
    assert.equal(body.data.length, 4);
  });

  test('AC-1: default sort is title ascending', async () => {
    const { body } = await get('/books');
    assert.equal(body.data[0].title, 'Accelerate');
    assert.equal(body.data[3].title, 'The Pragmatic Programmer');
  });

  test('AC-2: pagination — page 2, limit 2', async () => {
    const { status, body } = await get('/books?page=2&limit=2');
    assert.equal(status, 200);
    assert.equal(body.total, 4);
    assert.equal(body.page, 2);
    assert.equal(body.limit, 2);
    assert.equal(body.data.length, 2);
    assert.equal(body.data[0].title, 'Refactoring');
    assert.equal(body.data[1].title, 'The Pragmatic Programmer');
  });

  test('AC-3: sort=author&order=asc', async () => {
    const { status, body } = await get('/books?sort=author&order=asc');
    assert.equal(status, 200);
    assert.equal(body.data[0].author, 'Andrew Hunt');
    assert.equal(body.data[3].author, 'Nicole Forsgren');
  });

  test('AC-3: sort=year&order=desc', async () => {
    const { status, body } = await get('/books?sort=year&order=desc');
    assert.equal(status, 200);
    assert.equal(body.data[0].year, 2018);
    assert.equal(body.data[1].year, 2017);
  });

  test('AC-4: page beyond range returns empty data with 200', async () => {
    const { status, body } = await get('/books?page=999');
    assert.equal(status, 200);
    assert.equal(body.total, 4);
    assert.equal(body.page, 999);
    assert.deepStrictEqual(body.data, []);
  });

  test('AC-5: invalid sort returns 400', async () => {
    const { status, body } = await get('/books?sort=invalid');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.length > 0);
  });

  test('AC-5: invalid order returns 400', async () => {
    const { status, body } = await get('/books?order=sideways');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string');
  });

  test('AC-5: non-integer page returns 400', async () => {
    const { status, body } = await get('/books?page=abc');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string');
  });

  test('AC-5: limit=0 returns 400', async () => {
    const { status, body } = await get('/books?limit=0');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string');
  });

  test('AC-5: limit=51 returns 400', async () => {
    const { status, body } = await get('/books?limit=51');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string');
  });
});
