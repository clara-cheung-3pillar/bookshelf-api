const express = require('express');
const store = require('./store');

function createApp() {
  const app = express();
  app.use(express.json());

  const SORT_FIELDS = ['title', 'author', 'year'];
  const ORDER_VALUES = ['asc', 'desc'];

  app.get('/books', (req, res) => {
    const { page: pageStr, limit: limitStr, sort, order } = req.query;

    const page = pageStr === undefined ? 1 : parseInt(pageStr, 10);
    const limit = limitStr === undefined ? 10 : parseInt(limitStr, 10);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ error: 'Invalid page: must be a positive integer' });
    }
    if (!Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({ error: 'Invalid limit: must be a positive integer' });
    }
    if (sort !== undefined && !SORT_FIELDS.includes(sort)) {
      return res.status(400).json({ error: `Invalid sort field: ${sort}. Allowed: ${SORT_FIELDS.join(', ')}` });
    }
    if (order !== undefined && !ORDER_VALUES.includes(order)) {
      return res.status(400).json({ error: `Invalid order: ${order}. Allowed: asc, desc` });
    }

    const { data, total } = store.queryBooks({ page, limit, sort, order });
    res.json({ data, total, page, limit });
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
