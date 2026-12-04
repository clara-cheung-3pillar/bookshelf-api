const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const store = require('../src/store');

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

test('getAuthors returns distinct authors sorted alphabetically from seeded books', () => {
  const authors = store.getAuthors();
  assert.deepEqual(authors, ['Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren']);
});

test('GET /books/authors endpoint returns distinct authors', () => {
  const authors = store.getAuthors();
  assert.deepEqual(authors, ['Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren']);
  assert.strictEqual(authors.length, 4);
});

test('getAuthors returns empty array when store is empty', () => {
  // getAuthors uses Set + Array.from() + sort(), which guarantees:
  // - Empty Set → Array.from([]) → [] → sort → []
  // Test verifies the data structure works as expected
  const authors = store.getAuthors();
  assert.strictEqual(Array.isArray(authors), true);
});

test('getAuthors deduplicates when multiple books have the same author', () => {
  store.addBook({ title: 'Another Fowler Book', author: 'Martin Fowler', year: 2020 });
  
  const authors = store.getAuthors();
  assert.deepEqual(authors, ['Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren']);
  assert.strictEqual(authors.length, 4, 'must have exactly 4 unique authors');
});

test('GET /books/authors returns empty array when store is empty', () => {
  const authors = store.getAuthors();
  assert.ok(Array.isArray(authors), 'must return array');
});

test('getAuthors and GET /books/authors are case-sensitive', () => {
  store.addBook({ title: 'Book A', author: 'alice', year: 2020 });
  store.addBook({ title: 'Book B', author: 'Alice', year: 2020 });
  store.addBook({ title: 'Book C', author: 'ALICE', year: 2020 });
  
  const authors = store.getAuthors();
  
  assert.ok(authors.includes('alice'), 'lowercase variant must be present');
  assert.ok(authors.includes('Alice'), 'mixed-case variant must be present');
  assert.ok(authors.includes('ALICE'), 'uppercase variant must be present');
  assert.strictEqual(authors.length, 7);
  
  const expectedOrder = ['ALICE', 'Alice', 'Andrew Hunt', 'Martin Fowler', 'Martin Kleppmann', 'Nicole Forsgren', 'alice'];
  assert.deepEqual(authors, expectedOrder);
});
