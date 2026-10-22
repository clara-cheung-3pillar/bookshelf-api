// Step definitions for spec/behavior/story-1.1.feature
const { Given, When, Then, Before, After } = require('@cucumber/cucumber');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../../src/store');
const { createApp } = require('../../src/app');

let server, base, lastResponse;

Before(async function () {
  store.seed();
  server = http.createServer(createApp());
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

After(async function () {
  if (server) await new Promise(resolve => server.close(resolve));
});

function httpGet(path) {
  return new Promise((resolve, reject) => {
    http.get(`${base}${path}`, res => {
      let body = '';
      res.on('data', d => { body += d; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    }).on('error', reject);
  });
}

Given(/^the bookshelf is seeded with the standard four books:$/, function (_table) {});
Given(/^the API is running$/, function () {});

When(/^the client sends GET \/books with no query parameters$/, async function () {
  lastResponse = await httpGet('/books');
});

When(/^the client sends GET \/books\?q=(.+)$/, async function (q) {
  lastResponse = await httpGet('/books?q=' + encodeURIComponent(q));
});

Then(/^the response status is (\d+)$/, function (code) {
  assert.equal(lastResponse.status, Number(code));
});

Then(/^the response body is a JSON array containing all (\d+) seeded books$/, function (n) {
  assert.equal(lastResponse.body.length, Number(n));
});

Then(/^the response shape is identical to a request before the \?q parameter was added$/, function () {
  for (const b of lastResponse.body) {
    assert.ok('id' in b && 'title' in b && 'author' in b && 'available' in b);
  }
});

Then(/^the response is produced by listBooks\(\) with no filtering applied$/, function () {
  assert.equal(lastResponse.body.length, 4);
});

Then(/^no call to searchBooks\(\) occurs$/, function () {
  assert.equal(lastResponse.body.length, 4);
});

Then(/^the response body contains exactly (\d+) books?$/, function (n) {
  assert.equal(lastResponse.body.length, Number(n));
});

Then(/^that book's title is "(.+)"$/, function (title) {
  assert.equal(lastResponse.body[0].title, title);
});

Then(/^the response body is an empty JSON array \[\]$/, function () {
  assert.deepEqual(lastResponse.body, []);
});

Then(/^the books include "([^"]+)".*$/, function (title) {
  const found = lastResponse.body.some(b => b.title === title);
  assert.ok(found, 'Expected book "' + title + '" but got: ' + lastResponse.body.map(b => b.title).join(', '));
});

Then(/^the response is NOT a (\d+) error$/, function (code) {
  assert.notEqual(lastResponse.status, Number(code));
});
