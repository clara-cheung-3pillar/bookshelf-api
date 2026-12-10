// Entry point that makes `node --test test/` work in Node.js v24.
// In Node v24, passing a directory to --test loads it via the CJS module
// resolver (which looks for index.js). Requiring the three test files here
// registers all their hooks and test() calls with the same runner instance.
require('./books.test.js');
require('./health.test.js');
require('./id-validation.test.js');
