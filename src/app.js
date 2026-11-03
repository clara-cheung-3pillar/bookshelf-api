const express = require('express');
const store = require('./store');

function createApp() {
  const app = express();
  app.use(express.json());

  const VALID_SORT = ['title', 'author', 'year'];
  const VALID_ORDER = ['asc', 'desc'];

  app.get('/books', (req, res) => {
    const { page: pageStr, limit: limitStr, sort = 'title', order = 'asc' } = req.query;

    // Parse and validate page
    const page = pageStr === undefined ? 1 : Number(pageStr);
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ error: 'page must be a positive integer' });
    }

    // Parse and validate limit
    const limit = limitStr === undefined ? 20 : Number(limitStr);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({ error: 'limit must be an integer between 1 and 50' });
    }

    // Validate sort
    if (!VALID_SORT.includes(sort)) {
      return res.status(400).json({ error: 'sort must be one of: title, author, year' });
    }

    // Validate order
    if (!VALID_ORDER.includes(order)) {
      return res.status(400).json({ error: 'order must be one of: asc, desc' });
    }

    res.json(store.queryBooks({ page, limit, sort, order }));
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
