# Questions: ID Validation for Book and Loan Endpoints

**Sources:** 
- Helix knowledge graph: confirmed TypeScript source files in `/src`, test files in `/test`
- Repository files: read `/src/app.js` (Express route handlers), `/src/store.js` (data access layer)

## Technical Questions

1. **Route ID parsing behavior in `app.js`:** 
   - Lines 13, 27, and 34 of `/src/app.js` all convert the route parameter `req.params.id` to a number using `Number()`. What does `Number()` return when given a non-numeric string like `"abc"`, and how does the downstream code (store layer) handle `NaN` or invalid values?

2. **Store layer validation for `getBook()` in `/src/store.js`:**
   - Line 30-31: Does `getBook()` treat `NaN` as a valid key lookup on the `books` Map, and if so, does it return `null` or some other value? How does `Number(NaN)` behave as a Map key?

3. **Store layer validation for `lend()` in `/src/store.js`:**
   - Line 34-36: When `lend()` receives a non-integer ID (e.g., from `Number("1.5")` or `Number("-1")`), does `books.get(bookId)` return falsy, and therefore trigger the `'not_found'` error?

4. **Store layer validation for `giveBack()` in `/src/store.js`:**
   - Line 44-46: When `giveBack()` receives a non-integer or negative ID, does `loans.get(loanId)` return falsy and trigger the `'not_found'` error?

5. **Route-to-response mapping in `app.js`:**
   - Current code: `GET /books/:id` (line 12-15), `POST /books/:id/loans` (line 24-31), and `POST /loans/:id/return` (line 33-37) all map a falsy/error result from the store to a 404 response. What validation, if any, exists in the Express routing layer to distinguish between an invalid ID format and a missing record?

6. **Test coverage:**
   - What test cases currently exist for invalid ID formats (e.g., `abc`, `1.5`, `-1`, `0`)? Do any tests assert the current 404 behavior for these cases, and would they need to be updated?
