const express = require('express');
const store = require('./store');

const VALID_SORTS = ['title', 'author', 'year'];
const VALID_ORDERS = ['asc', 'desc'];

function parsePositiveInt(str) {
  if (!/^\d+$/.test(str)) return null;
  const n = Number(str);
  return n >= 1 ? n : null;
}

function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/books', (req, res) => {
    const { page: rawPage, limit: rawLimit, sort: rawSort, order: rawOrder } = req.query;

    let page = 1;
    if (rawPage !== undefined) {
      page = parsePositiveInt(rawPage);
      if (page === null) return res.status(400).json({ error: 'page must be a positive integer' });
    }

    let limit = 10;
    if (rawLimit !== undefined) {
      limit = parsePositiveInt(rawLimit);
      if (limit === null) return res.status(400).json({ error: 'limit must be a positive integer' });
    }

    if (rawSort !== undefined && !VALID_SORTS.includes(rawSort)) {
      return res.status(400).json({ error: `sort must be one of: ${VALID_SORTS.join(', ')}` });
    }

    if (rawOrder !== undefined && !VALID_ORDERS.includes(rawOrder)) {
      return res.status(400).json({ error: `order must be one of: ${VALID_ORDERS.join(', ')}` });
    }

    const sort = rawSort;
    const order = rawOrder ?? 'asc';

    const { total, data } = store.getBooks({ page, limit, sort, order });
    res.json({ total, page, limit, data });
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
