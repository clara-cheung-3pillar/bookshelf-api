const { test, beforeEach, describe, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../src/store');
const { createApp } = require('../src/app');

beforeEach(() => store.seed());

// ── Store unit tests ──────────────────────────────────────────────────────────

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

// ── GET /books — pagination, sorting and response envelope (HTTP tests) ───────
//
// Seeded books (insertion order, ids 1–4):
//   1: Designing Data-Intensive Applications, Martin Kleppmann, 2017
//   2: The Pragmatic Programmer,              Andrew Hunt,       1999
//   3: Refactoring,                           Martin Fowler,     1999
//   4: Accelerate,                            Nicole Forsgren,   2018

describe('GET /books — pagination and sorting', () => {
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

  // ── AC-1: response envelope and defaults ──────────────────────────────────

  test('default request returns 200 envelope with total=4, page=1, limit=10 (AC-1, REQ-F-01, REQ-F-02, REQ-F-05)', async () => {
    const { status, body } = await get('/books');
    assert.equal(status, 200);
    assert.equal(body.total, 4);
    assert.equal(body.page, 1);
    assert.equal(body.limit, 10);
    assert.ok(Array.isArray(body.data));
    assert.equal(body.data.length, 4);
  });

  test('default request returns books in insertion order (AC-1)', async () => {
    const { body } = await get('/books');
    const titles = body.data.map((b) => b.title);
    assert.deepEqual(titles, [
      'Designing Data-Intensive Applications',
      'The Pragmatic Programmer',
      'Refactoring',
      'Accelerate',
    ]);
  });

  test('response body is an envelope object, not a bare array (AC-1, REQ-F-05)', async () => {
    const { body } = await get('/books');
    assert.equal(typeof body, 'object');
    assert.ok(!Array.isArray(body));
    assert.ok('total' in body && 'page' in body && 'limit' in body && 'data' in body);
  });

  test('explicit page and limit are echoed in the envelope (AC-1, REQ-F-01, REQ-F-02)', async () => {
    const { status, body } = await get('/books?page=2&limit=3');
    assert.equal(status, 200);
    assert.equal(body.page, 2);
    assert.equal(body.limit, 3);
    assert.equal(body.total, 4);
  });

  // ── AC-3: pagination slicing ───────────────────────────────────────────────

  test('page=1 limit=2 returns first two books in insertion order (AC-3, REQ-F-07)', async () => {
    const { status, body } = await get('/books?page=1&limit=2');
    assert.equal(status, 200);
    assert.equal(body.data.length, 2);
    assert.equal(body.data[0].title, 'Designing Data-Intensive Applications');
    assert.equal(body.data[1].title, 'The Pragmatic Programmer');
  });

  test('page=2 limit=2 returns second pair of books (AC-3, REQ-F-07)', async () => {
    const { status, body } = await get('/books?page=2&limit=2');
    assert.equal(status, 200);
    assert.equal(body.data.length, 2);
    assert.equal(body.data[0].title, 'Refactoring');
    assert.equal(body.data[1].title, 'Accelerate');
  });

  test('partial last page returns only the remaining book (AC-3, REQ-F-07)', async () => {
    const { status, body } = await get('/books?page=2&limit=3');
    assert.equal(status, 200);
    assert.equal(body.data.length, 1);
    assert.equal(body.data[0].title, 'Accelerate');
  });

  test('page beyond range returns 200 with empty data and correct total (AC-3, REQ-F-07)', async () => {
    const { status, body } = await get('/books?page=10&limit=10');
    assert.equal(status, 200);
    assert.equal(body.data.length, 0);
    assert.equal(body.total, 4);
  });

  test('total is accurate independent of current page (AC-1, REQ-F-07)', async () => {
    const { body: p1 } = await get('/books?page=1&limit=2');
    const { body: p2 } = await get('/books?page=2&limit=2');
    assert.equal(p1.total, 4);
    assert.equal(p2.total, 4);
  });

  // ── AC-2: sorting ─────────────────────────────────────────────────────────

  test('sort=title order=asc: case-insensitive ascending title order (AC-2, REQ-F-03, REQ-F-06)', async () => {
    const { status, body } = await get('/books?sort=title&order=asc');
    assert.equal(status, 200);
    assert.deepEqual(body.data.map((b) => b.title), [
      'Accelerate',
      'Designing Data-Intensive Applications',
      'Refactoring',
      'The Pragmatic Programmer',
    ]);
  });

  test('sort=title order=desc: case-insensitive descending title order (AC-2, REQ-F-06)', async () => {
    const { body } = await get('/books?sort=title&order=desc');
    assert.deepEqual(body.data.map((b) => b.title), [
      'The Pragmatic Programmer',
      'Refactoring',
      'Designing Data-Intensive Applications',
      'Accelerate',
    ]);
  });

  test('sort=author order=asc: case-insensitive ascending author order (AC-2, REQ-F-06)', async () => {
    const { body } = await get('/books?sort=author&order=asc');
    assert.deepEqual(body.data.map((b) => b.author), [
      'Andrew Hunt',
      'Martin Fowler',
      'Martin Kleppmann',
      'Nicole Forsgren',
    ]);
  });

  test('sort=author order=desc: case-insensitive descending author order (AC-2, REQ-F-06)', async () => {
    const { body } = await get('/books?sort=author&order=desc');
    assert.deepEqual(body.data.map((b) => b.author), [
      'Nicole Forsgren',
      'Martin Kleppmann',
      'Martin Fowler',
      'Andrew Hunt',
    ]);
  });

  test('sort=year order=asc: numeric ascending year order (AC-2, REQ-F-06)', async () => {
    const { status, body } = await get('/books?sort=year&order=asc');
    assert.equal(status, 200);
    assert.deepEqual(body.data.map((b) => b.year), [1999, 1999, 2017, 2018]);
  });

  test('sort=year order=desc: numeric descending year order (AC-2, REQ-F-06)', async () => {
    const { body } = await get('/books?sort=year&order=desc');
    assert.deepEqual(body.data.map((b) => b.year), [2018, 2017, 1999, 1999]);
  });

  test('equal sort-key values preserve insertion order — stable sort (AC-2, REQ-F-06)', async () => {
    // "The Pragmatic Programmer" (id=2) and "Refactoring" (id=3) both have year=1999.
    // Stable sort must preserve insertion order within tied keys.
    const { body } = await get('/books?sort=year&order=asc');
    const tied = body.data.filter((b) => b.year === 1999);
    assert.equal(tied[0].title, 'The Pragmatic Programmer');
    assert.equal(tied[1].title, 'Refactoring');
  });

  test('order without sort returns books in insertion order (AC-2, REQ-F-04)', async () => {
    const { body } = await get('/books?order=desc');
    assert.deepEqual(body.data.map((b) => b.title), [
      'Designing Data-Intensive Applications',
      'The Pragmatic Programmer',
      'Refactoring',
      'Accelerate',
    ]);
  });

  test('sort and pagination combined: sort=title asc page=1 limit=2 (AC-2, AC-3, REQ-F-07)', async () => {
    const { body } = await get('/books?sort=title&order=asc&page=1&limit=2');
    assert.equal(body.data.length, 2);
    assert.equal(body.data[0].title, 'Accelerate');
    assert.equal(body.data[1].title, 'Designing Data-Intensive Applications');
  });

  // ── AC-4: invalid parameter values return HTTP 400 ────────────────────────

  test('page=0 returns 400 with error mentioning "page" (AC-4, REQ-F-08)', async () => {
    const { status, body } = await get('/books?page=0');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('page'));
  });

  test('page=-1 returns 400 (AC-4, REQ-F-08)', async () => {
    const { status, body } = await get('/books?page=-1');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('page'));
  });

  test('page=abc returns 400 (AC-4, REQ-F-08)', async () => {
    const { status, body } = await get('/books?page=abc');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('page'));
  });

  test('page=1.5 returns 400 (AC-4, REQ-F-08)', async () => {
    const { status, body } = await get('/books?page=1.5');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('page'));
  });

  test('limit=0 returns 400 with error mentioning "limit" (AC-4, REQ-F-08)', async () => {
    const { status, body } = await get('/books?limit=0');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('limit'));
  });

  test('limit=-5 returns 400 (AC-4, REQ-F-08)', async () => {
    const { status, body } = await get('/books?limit=-5');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('limit'));
  });

  test('sort=isbn returns 400 with error mentioning "sort" (AC-4, REQ-F-09)', async () => {
    const { status, body } = await get('/books?sort=isbn');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('sort'));
  });

  test('order=random returns 400 with error mentioning "order" (AC-4, REQ-F-10)', async () => {
    const { status, body } = await get('/books?order=random');
    assert.equal(status, 400);
    assert.ok(typeof body.error === 'string' && body.error.toLowerCase().includes('order'));
  });
});
