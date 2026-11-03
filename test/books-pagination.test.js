/**
 * HTTP-level tests for GET /books — pagination and sorting (Story 1.1).
 *
 * The store module starts empty in this subprocess (fresh Node.js worker),
 * so we seed it directly with addBook() before starting the server.
 *
 * Covers: REQ-F-01, REQ-F-02, REQ-F-03, REQ-F-04, REQ-F-05,
 *         REQ-F-06, REQ-F-07, REQ-F-08, REQ-F-09
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http   = require('node:http');
const store  = require('../src/store');
const { createApp } = require('../src/app');

// 12-book fixture matching spec/behavior/story-1.1.feature Background table
const FIXTURE = [
  { title: 'TAOCP',                       author: 'Donald Knuth',     year: 1968 },
  { title: 'The Mythical Man-Month',       author: 'Fred Brooks',      year: 1975 },
  { title: 'SICP',                         author: 'Harold Abelson',   year: 1984 },
  { title: 'Code Complete',                author: 'Steve McConnell',  year: 1993 },
  { title: 'Design Patterns',              author: 'GoF',              year: 1994 },
  { title: 'The Pragmatic Programmer',     author: 'Andrew Hunt',      year: 1999 },
  { title: 'Refactoring',                  author: 'Martin Fowler',    year: 1999 },
  { title: 'Domain-Driven Design',         author: 'Eric Evans',       year: 2003 },
  { title: 'Working Effectively',          author: 'Michael Feathers', year: 2004 },
  { title: 'Clean Code',                   author: 'Robert Martin',    year: 2008 },
  { title: 'Introduction to Algorithms',   author: 'Thomas Cormen',    year: 2009 },
  { title: 'Algorithms',                   author: 'Robert Sedgewick', year: 2011 },
];

let server;
let baseUrl;

before(() => {
  FIXTURE.forEach((b) => store.addBook(b));
  return new Promise((resolve) => {
    server = createApp().listen(0, () => {
      baseUrl = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
});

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

// ─────────────────────────────────────────────────────────
// AC-1 / REQ-F-01, REQ-F-02 — Pagination parameters accepted
// ─────────────────────────────────────────────────────────

test('GET /books with no params returns envelope with total=12, page=1, limit=10 and 10 books (AC-1, REQ-F-01, REQ-F-02, REQ-F-07)', async () => {
  const { status, body } = await get('/books');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.page, 1);
  assert.equal(body.limit, 10);
  assert.equal(body.books.length, 10);
});

test('GET /books?page=2&limit=5 returns second page with correct metadata (AC-1, REQ-F-06)', async () => {
  const { status, body } = await get('/books?page=2&limit=5');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.page, 2);
  assert.equal(body.limit, 5);
  assert.equal(body.books.length, 5);
  // Insertion order: skip 5, so books[5] = "The Pragmatic Programmer"
  assert.equal(body.books[0].title, 'The Pragmatic Programmer');
});

test('GET /books?page=100&limit=10 returns empty books array with HTTP 200 and correct metadata (AC-1, REQ-F-06)', async () => {
  const { status, body } = await get('/books?page=100&limit=10');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.page, 100);
  assert.equal(body.limit, 10);
  assert.equal(body.books.length, 0);
});

test('GET /books?page=2&limit=10 returns the 2 remaining books (last page, AC-1, REQ-F-06)', async () => {
  const { status, body } = await get('/books?page=2&limit=10');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.books.length, 2);
});

// ─── invalid page ───────────────────────────────────────

test('GET /books?page=0 returns 400 with error field (AC-1, REQ-F-01, REQ-F-08)', async () => {
  const { status, body } = await get('/books?page=0');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?page=-1 returns 400 (AC-1, REQ-F-01)', async () => {
  const { status, body } = await get('/books?page=-1');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?page=abc returns 400 (AC-1, REQ-F-01)', async () => {
  const { status, body } = await get('/books?page=abc');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?page=1.5 returns 400 (AC-1, REQ-F-01)', async () => {
  const { status, body } = await get('/books?page=1.5');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

// ─── invalid limit ──────────────────────────────────────

test('GET /books?limit=0 returns 400 (AC-1, REQ-F-02, REQ-F-08)', async () => {
  const { status, body } = await get('/books?limit=0');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?limit=-5 returns 400 (AC-1, REQ-F-02)', async () => {
  const { status, body } = await get('/books?limit=-5');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?limit=xyz returns 400 (AC-1, REQ-F-02)', async () => {
  const { status, body } = await get('/books?limit=xyz');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?limit=2.5 returns 400 (AC-1, REQ-F-02)', async () => {
  const { status, body } = await get('/books?limit=2.5');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

// ─────────────────────────────────────────────────────────
// AC-2 / REQ-F-03, REQ-F-04 — Sorting parameters accepted
// ─────────────────────────────────────────────────────────

test('GET /books?sort=title returns 200 (AC-2, REQ-F-03)', async () => {
  const { status } = await get('/books?sort=title');
  assert.equal(status, 200);
});

test('GET /books?sort=author returns 200 (AC-2, REQ-F-03)', async () => {
  const { status } = await get('/books?sort=author');
  assert.equal(status, 200);
});

test('GET /books?sort=year returns 200 (AC-2, REQ-F-03)', async () => {
  const { status } = await get('/books?sort=year');
  assert.equal(status, 200);
});

test('GET /books?sort=title&order=desc returns 200 (AC-2, REQ-F-04)', async () => {
  const { status } = await get('/books?sort=title&order=desc');
  assert.equal(status, 200);
});

test('GET /books?order=desc (no sort) is silently accepted, returns 200 (AC-2, REQ-F-04)', async () => {
  const { status, body } = await get('/books?order=desc');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.page, 1);
});

// ─── invalid sort ────────────────────────────────────────

test('GET /books?sort=rating returns 400 (AC-2, REQ-F-03, REQ-F-08)', async () => {
  const { status, body } = await get('/books?sort=rating');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?sort=Title (wrong case) returns 400 (AC-2, REQ-F-03)', async () => {
  const { status, body } = await get('/books?sort=Title');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?sort=YEAR (wrong case) returns 400 (AC-2, REQ-F-03)', async () => {
  const { status, body } = await get('/books?sort=YEAR');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

// ─── invalid order ───────────────────────────────────────

test('GET /books?sort=title&order=random returns 400 (AC-2, REQ-F-04, REQ-F-08)', async () => {
  const { status, body } = await get('/books?sort=title&order=random');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?sort=title&order=ASC (wrong case) returns 400 (AC-2, REQ-F-04)', async () => {
  const { status, body } = await get('/books?sort=title&order=ASC');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

test('GET /books?order=RANDOM (no sort) returns 400 — invalid order is always checked (AC-2, REQ-F-04)', async () => {
  const { status, body } = await get('/books?order=RANDOM');
  assert.equal(status, 400);
  assert.ok(typeof body.error === 'string' && body.error.length > 0);
});

// ─────────────────────────────────────────────────────────
// AC-3 / REQ-F-05 — Sorting behaviour
// ─────────────────────────────────────────────────────────

test('GET /books?sort=title&order=asc&limit=12 — first=Algorithms, last=Working Effectively (AC-3, REQ-F-05)', async () => {
  const { status, body } = await get('/books?sort=title&order=asc&limit=12');
  assert.equal(status, 200);
  assert.equal(body.books.length, 12);
  assert.equal(body.books[0].title, 'Algorithms');
  assert.equal(body.books[11].title, 'Working Effectively');
});

test('GET /books?sort=title&order=desc&limit=12 — first=Working Effectively, last=Algorithms (AC-3, REQ-F-05)', async () => {
  const { status, body } = await get('/books?sort=title&order=desc&limit=12');
  assert.equal(status, 200);
  assert.equal(body.books.length, 12);
  assert.equal(body.books[0].title, 'Working Effectively');
  assert.equal(body.books[11].title, 'Algorithms');
});

test('GET /books?sort=author&order=asc&limit=12 — first=Andrew Hunt, last=Thomas Cormen (AC-3, REQ-F-05)', async () => {
  const { status, body } = await get('/books?sort=author&order=asc&limit=12');
  assert.equal(status, 200);
  assert.equal(body.books.length, 12);
  assert.equal(body.books[0].author, 'Andrew Hunt');
  assert.equal(body.books[11].author, 'Thomas Cormen');
});

test('GET /books?sort=year&order=asc&limit=12 — first year 1968, last year 2011 (AC-3, REQ-F-05)', async () => {
  const { status, body } = await get('/books?sort=year&order=asc&limit=12');
  assert.equal(status, 200);
  assert.equal(body.books[0].year, 1968);
  assert.equal(body.books[11].year, 2011);
});

test('GET /books?sort=year&order=desc&limit=12 — first year 2011, last year 1968 (AC-3, REQ-F-05)', async () => {
  const { status, body } = await get('/books?sort=year&order=desc&limit=12');
  assert.equal(status, 200);
  assert.equal(body.books[0].year, 2011);
  assert.equal(body.books[11].year, 1968);
});

test('GET /books?sort=year&order=asc&limit=3&page=1 — sorting applied before pagination, total=12 (AC-3, REQ-F-05, REQ-F-06)', async () => {
  const { status, body } = await get('/books?sort=year&order=asc&page=1&limit=3');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.books.length, 3);
  assert.equal(body.books[0].year, 1968);
});

// default order is asc when sort is supplied and order is omitted
test('GET /books?sort=year&limit=12 (no order) defaults to asc — first 1968, last 2011 (AC-2, REQ-F-04)', async () => {
  const { status, body } = await get('/books?sort=year&limit=12');
  assert.equal(status, 200);
  assert.equal(body.books[0].year, 1968);
  assert.equal(body.books[11].year, 2011);
});

// ─────────────────────────────────────────────────────────
// AC-5 / REQ-F-07 — Response envelope shape
// ─────────────────────────────────────────────────────────

test('GET /books response body has exactly the top-level fields total, page, limit, books (AC-5, REQ-F-07)', async () => {
  const { status, body } = await get('/books');
  assert.equal(status, 200);
  const keys = Object.keys(body).sort();
  assert.deepEqual(keys, ['books', 'limit', 'page', 'total']);
  assert.ok(Array.isArray(body.books));
});

test('total is unaffected by page value — same total on page 3 with limit 5 (AC-5, REQ-F-07)', async () => {
  const { status, body } = await get('/books?page=3&limit=5');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
});

test('total is present when page is beyond last book (AC-5, REQ-F-07)', async () => {
  const { status, body } = await get('/books?page=99&limit=10');
  assert.equal(status, 200);
  assert.equal(body.total, 12);
  assert.equal(body.books.length, 0);
});
