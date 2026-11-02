// In-memory store. Fine for a demo; swap for a database later.
const books = new Map();
const loans = new Map();
let nextBookId = 1;
let nextLoanId = 1;

function seed() {
  books.clear();
  loans.clear();
  nextBookId = 1;
  nextLoanId = 1;
  [
    { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', year: 2017 },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', year: 1999 },
    { title: 'Refactoring', author: 'Martin Fowler', year: 1999 },
    { title: 'Accelerate', author: 'Nicole Forsgren', year: 2018 },
  ].forEach(addBook);
}

function addBook({ title, author, year }) {
  const book = { id: nextBookId++, title, author, year, available: true };
  books.set(book.id, book);
  return book;
}

function listBooks() {
  return [...books.values()];
}

function queryBooks({ page = 1, limit = 10, sort, order = 'asc' } = {}) {
  let result = [...books.values()];

  if (sort) {
    const dir = order === 'desc' ? -1 : 1;
    result = result.slice().sort((a, b) => {
      const av = a[sort] ?? '';
      const bv = b[sort] ?? '';
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }

  const total = result.length;
  const start = (page - 1) * limit;
  const data = result.slice(start, start + limit);
  return { data, total };
}

function getBook(id) {
  return books.get(id) ?? null;
}

function lend(bookId, borrower) {
  const book = books.get(bookId);
  if (!book) return { error: 'not_found' };
  if (!book.available) return { error: 'unavailable' };
  book.available = false;
  const loan = { id: nextLoanId++, bookId, borrower, lentAt: new Date().toISOString(), returnedAt: null };
  loans.set(loan.id, loan);
  return { loan };
}

function giveBack(loanId) {
  const loan = loans.get(loanId);
  if (!loan || loan.returnedAt) return { error: 'not_found' };
  loan.returnedAt = new Date().toISOString();
  books.get(loan.bookId).available = true;
  return { loan };
}

module.exports = { seed, addBook, listBooks, queryBooks, getBook, lend, giveBack };
