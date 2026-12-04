# Technical Questions: GET /books/authors Endpoint

**Sources**: No Helix documents available. Code graph confirmed Express.js structure with 6 TypeScript files (src/app.js, src/store.js, src/server.js, test/books.test.js, test/health.test.js, eslint.config.js). Data model and existing endpoints reviewed directly from src/app.js and src/store.js.

## Questions

1. **Data Model - Author Field**: Does the books data model always have an `author` field present, or can it be null/undefined? (Check src/store.js:21 and POST validation in src/app.js:20)

2. **Duplicate Handling**: Should the endpoint deduplicate author names (e.g., if two books are by "Martin Fowler", return "Martin Fowler" only once), or return all author names with duplicates preserved?

3. **Empty Set Handling**: If no books exist in the store, should the endpoint return an empty JSON array `[]` or a different response?

4. **Case Sensitivity**: Should alphabetical sorting and deduplication be case-sensitive or case-insensitive? (e.g., "martin fowler" vs "Martin Fowler")

5. **HTTP Response Format**: Should the response be a simple JSON array of strings like `["Author A", "Author B"]`, or should it be wrapped in an object like `{ "authors": ["Author A", "Author B"] }`?

6. **Store API - New Function**: Does the new functionality require a new store.js function (e.g., `getAuthors()`), or should the endpoint implementation fetch and process data directly from existing store functions?

7. **Test Framework Pattern**: The existing test file (test/books.test.js) uses Node.js built-in test framework (node:test). Should the new test follow the same pattern, or use a different testing approach?

8. **Test Scope**: Should the new test only verify the endpoint returns distinct sorted authors, or should it also test edge cases like empty store, single book, duplicate authors, and case sensitivity?
