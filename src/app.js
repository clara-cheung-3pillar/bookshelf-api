const express = require('express');
const store = require('./store');

function createApp() {
  const app = express();
  app.use(express.json());

  function requirePositiveIntId(resourceName) {
    return function (req, res, next) {
      const n = Number(req.params.id);
      if (!Number.isInteger(n) || n < 1) {
        return res.status(400).json({
          error: `${resourceName} id must be a positive whole number`,
        });
      }
      next();
    };
  }

  app.get('/books', (req, res) => {
    res.json(store.listBooks());
  });

  app.get('/books/:id', requirePositiveIntId('book'), (req, res) => {
    const book = store.getBook(Number(req.params.id));
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  });

  app.post('/books', (req, res) => {
    const { title, author, year } = req.body ?? {};
    if (!title || !author) return res.status(400).json({ error: 'title and author are required' });
    res.status(201).json(store.addBook({ title, author, year }));
  });

  app.post('/books/:id/loans', requirePositiveIntId('book'), (req, res) => {
    const { borrower } = req.body ?? {};
    if (!borrower) return res.status(400).json({ error: 'borrower is required' });
    const result = store.lend(Number(req.params.id), borrower);
    if (result.error === 'not_found') return res.status(404).json({ error: 'Book not found' });
    if (result.error === 'unavailable') return res.status(409).json({ error: 'Book is already on loan' });
    res.status(201).json(result.loan);
  });

  app.post('/loans/:id/return', requirePositiveIntId('loan'), (req, res) => {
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
