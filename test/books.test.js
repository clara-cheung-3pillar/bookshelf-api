// test/books.test.js
// Story 1.1 — Search bookshelf by title and author
// AC-1.1.1 (unfiltered), AC-1.1.2 (title), AC-1.1.3 (case-insensitive title),
// AC-1.1.4 (author), AC-1.1.5 (no-match → [])
// PBT: subset invariant, empty-string completeness, case-insensitivity invariant
// Note: year matching tests belong to Story 1.2 and are not in this file.

const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const fc = require('fast-check');
const store = require('../src/store');
const { createApp } = require('../src/app');

// Minimal HTTP helper — starts the app on an ephemeral port, runs cb, then closes.
function withServer(cb) {
  return new Promise((resolve, reject) => {
    store.seed();
    const server = http.createServer(createApp());
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const base = `http://127.0.0.1:${port}`;
      const get = (path) => new Promise((res, rej) => {
        http.get(`${base}${path}`, (r) => {
          let body = '';
          r.on('data', d => { body += d; });
          r.on('end', () => res({ status: r.statusCode, body: JSON.parse(body) }));
        }).on('error', rej);
      });
      cb(get).then(resolve, reject).finally(() => server.close());
    });
  });
}

beforeEach(() => store.seed());

// --- pre-existing store tests ---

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

// --- AC-1.1.1: unfiltered path returns all books (REQ-F-01, REQ-NF-01, REQ-NF-02) ---

test('searchBooks with empty string returns all books', () => {
  assert.equal(store.searchBooks('').length, 4);
});

// --- AC-1.1.2: title match, case-insensitive substring (REQ-F-02) ---

test('searchBooks matches title case-insensitively', () => {
  const results = store.searchBooks('pragmatic');
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'The Pragmatic Programmer');
});

// --- AC-1.1.3: case-insensitivity symmetric (REQ-F-02) ---

test('searchBooks title search case-insensitive — uppercase same as lowercase', () => {
  const lower = store.searchBooks('pragmatic');
  const upper = store.searchBooks('PRAGMATIC');
  assert.equal(upper.length, lower.length);
  assert.equal(upper[0].title, 'The Pragmatic Programmer');
});

// --- AC-1.1.4: author match, case-insensitive substring (REQ-F-03) ---

test('searchBooks matches author case-insensitively', () => {
  const results = store.searchBooks('MARTIN');
  assert.equal(results.length, 2);
});

test('searchBooks matches partial author name', () => {
  const results = store.searchBooks('forsgren');
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Accelerate');
});

// --- AC-1.1.5: no-match returns [] not 404 (REQ-F-05) ---

test('searchBooks returns empty array when nothing matches', () => {
  const results = store.searchBooks('zzz-no-match');
  assert.deepEqual(results, []);
});

// --- HTTP route tests — covers src/app.js GET /books handler (AC-1.1.1, 1.1.2, 1.1.5) ---

test('GET /books with no ?q returns all books', () => {
  return withServer(async (get) => {
    const { status, body } = await get('/books');
    assert.equal(status, 200);
    assert.equal(body.length, 4);
  });
});

test('GET /books?q=pragmatic returns The Pragmatic Programmer', () => {
  return withServer(async (get) => {
    const { status, body } = await get('/books?q=pragmatic');
    assert.equal(status, 200);
    assert.equal(body.length, 1);
    assert.equal(body[0].title, 'The Pragmatic Programmer');
  });
});

test('GET /books?q=MARTIN returns 2 books (case-insensitive author match)', () => {
  return withServer(async (get) => {
    const { status, body } = await get('/books?q=MARTIN');
    assert.equal(status, 200);
    assert.equal(body.length, 2);
  });
});

test('GET /books?q=zzz-no-match returns 200 with empty array', () => {
  return withServer(async (get) => {
    const { status, body } = await get('/books?q=zzz-no-match');
    assert.equal(status, 200);
    assert.deepEqual(body, []);
  });
});

// --- PBT: subset invariant (REQ-F-01, architecture ARCH-01) ---
// searchBooks(q) is always a subset of listBooks() for any q

test('PBT subset invariant: searchBooks result is always a subset of listBooks', () => {
  const allIds = new Set(store.listBooks().map(b => b.id));
  fc.assert(
    fc.property(fc.string(), q => {
      const results = store.searchBooks(q);
      return results.every(b => allIds.has(b.id));
    }),
    { numRuns: 200 }
  );
});

// --- PBT: empty-string completeness ---

test('PBT empty-string completeness: searchBooks(\'\') === listBooks()', () => {
  const all = store.listBooks();
  const found = store.searchBooks('');
  assert.equal(found.length, all.length);
  const foundIds = new Set(found.map(b => b.id));
  assert.ok(all.every(b => foundIds.has(b.id)));
});

// --- PBT: case-insensitivity invariant (REQ-F-02, REQ-F-03, ARCH-03) ---

test('PBT case-insensitivity: upper and lower queries return same count', () => {
  fc.assert(
    fc.property(fc.string({ minLength: 1, maxLength: 20 }), q => {
      const byLower = store.searchBooks(q.toLowerCase());
      const byUpper = store.searchBooks(q.toUpperCase());
      return byLower.length === byUpper.length;
    }),
    { numRuns: 200 }
  );
});
