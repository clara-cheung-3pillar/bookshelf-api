const express = require('express');
const store = require('./store');

const VALID_SORT  = new Set(['title', 'author', 'year']);
const VALID_ORDER = new Set(['asc', 'desc']);

/**
 * Parse a query-string value as a positive integer.
 * Returns { value } on success or { error: true } on failure.
 * When raw is absent / empty the supplied defaultValue is returned as { value }.
 */
function parsePositiveInt(raw, defaultValue) {
  if (raw === undefined || raw === null) return { value: defaultValue };
  if (typeof raw !== 'string') return { error: true };
  const trimmed = raw.trim();
  if (trimmed === '') return { value: defaultValue };
  const parsed = parseInt(trimmed, 10);
  if (isNaN(parsed) || parsed.toString() !== trimmed || parsed < 1) return { error: true };
  return { value: parsed };
}

/**
 * Validate `sort` and `order` query params.
 * Returns { sort, order } on success or { error: '<message>' } on failure.
 * `order` is validated unconditionally (even when `sort` is absent).
 */
function validateSortParams(rawSort, rawOrder) {
  if (rawSort !== undefined && (typeof rawSort !== 'string' || !VALID_SORT.has(rawSort))) {
    return { error: 'sort must be one of: title, author, year' };
  }
  if (rawOrder !== undefined && (typeof rawOrder !== 'string' || !VALID_ORDER.has(rawOrder))) {
    return { error: 'order must be one of: asc, desc' };
  }
  return {
    sort:  rawSort  || null,
    order: rawOrder || 'asc',
  };
}

/**
 * Return a sorted shallow copy of the book array; never mutates the original.
 */
function sortBooks(books, sort, order) {
  const copy = books.slice();
  copy.sort((a, b) => {
    const av = a[sort];
    const bv = b[sort];
    const cmp = sort === 'year' ? av - bv : (av < bv ? -1 : av > bv ? 1 : 0);
    return order === 'desc' ? -cmp : cmp;
  });
  return copy;
}

/**
 * Slice the book array to the requested page window.
 */
function paginateBooks(books, page, limit) {
  const skip = (page - 1) * limit;
  return books.slice(skip, skip + limit);
}

function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/books', (req, res) => {
    const pageResult = parsePositiveInt(req.query.page, 1);
    if (pageResult.error) {
      return res.status(400).json({ error: 'page must be a positive integer' });
    }

    const limitResult = parsePositiveInt(req.query.limit, 10);
    if (limitResult.error) {
      return res.status(400).json({ error: 'limit must be a positive integer' });
    }

    const sortResult = validateSortParams(req.query.sort, req.query.order);
    if (sortResult.error) {
      return res.status(400).json({ error: sortResult.error });
    }

    const page  = pageResult.value;
    const limit = limitResult.value;
    const { sort, order } = sortResult;

    const allBooks = store.listBooks();
    const total    = allBooks.length;
    const sorted   = sort ? sortBooks(allBooks, sort, order) : allBooks;
    const books    = paginateBooks(sorted, page, limit);

    res.json({ total, page, limit, books });
  });

  app.get('/books/:id', (req, res) => {
    const book = store.getBook(Number(req.params.id));
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  });

  app.post('/books', (req, res) => {
    const { title, author, year } = req.body ?? {};
    if (!title || !author) return res.status(400).json({ error: 'title and author are required' });
    res.status(201).json(store.addBook({ title, author, year }));
  });

  app.post('/books/:id/loans', (req, res) => {
    const { borrower } = req.body ?? {};
    if (!borrower) return res.status(400).json({ error: 'borrower is required' });
    const result = store.lend(Number(req.params.id), borrower);
    if (result.error === 'not_found') return res.status(404).json({ error: 'Book not found' });
    if (result.error === 'unavailable') return res.status(409).json({ error: 'Book is already on loan' });
    res.status(201).json(result.loan);
  });

  app.post('/loans/:id/return', (req, res) => {
    const result = store.giveBack(Number(req.params.id));
    if (result.error) return res.status(404).json({ error: 'Loan not found' });
    res.json(result.loan);
  });

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      uptimeSeconds: process.uptime(),
      bookCount: store.listBooks().length,
    });
  });

  return app;
}

module.exports = { createApp };
