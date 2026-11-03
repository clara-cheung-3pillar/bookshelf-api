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

// Allowlist for sort fields — never use raw query input as a property key.
const SORT_FIELDS = { title: 'title', author: 'author', year: 'year' };

function queryBooks({ page = 1, limit = 20, sort = 'title', order = 'asc' } = {}) {
  const field = SORT_FIELDS[sort]; // already validated by the route handler
  const all = [...books.values()];

  all.sort((a, b) => {
    let cmp;
    if (field === 'year') {
      cmp = a.year - b.year;
    } else {
      cmp = String(a[field]).localeCompare(String(b[field]));
    }
    return order === 'desc' ? -cmp : cmp;
  });

  const total = all.length;
  const start = (page - 1) * limit;
  const data = all.slice(start, start + limit);

  return { total, page, limit, data };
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

module.exports = { seed, addBook, listBooks, getBook, lend, giveBack, queryBooks };
