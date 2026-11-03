'use strict';

const { Given, When, Then, Before, After } = require('@cucumber/cucumber');
const assert = require('node:assert');
const http = require('node:http');
const store = require('../../../src/store');
const { createApp } = require('../../../src/app');

Before(async function () {
  store.seed();
  await new Promise((resolve) => {
    this.server = createApp().listen(0, () => {
      this.baseUrl = `http://localhost:${this.server.address().port}`;
      resolve();
    });
  });
});

After(async function () {
  if (this.server) {
    await new Promise((resolve) => this.server.close(resolve));
    this.server = null;
  }
});

Given('the bookshelf-api is running', function () {
  assert.ok(this.server, 'Server must be running');
});

Given(/^the store is seeded with (\d+) books:$/, function (countStr, _dataTable) {
  assert.equal(store.listBooks().length, parseInt(countStr, 10));
});

When(/^I send GET \/books with no query parameters$/, async function () {
  this.response = await httpGet(this.baseUrl, '/books');
});

When(/^I send GET \/books\?page=(\d+)&limit=(\d+)$/, async function (page, limit) {
  this.response = await httpGet(this.baseUrl, '/books?page=' + page + '&limit=' + limit);
});

When(/^I send GET \/books\?sort=([a-z_]+)&order=([a-z]+)$/, async function (sort, order) {
  this.response = await httpGet(this.baseUrl, '/books?sort=' + sort + '&order=' + order);
});

When(/^I send GET \/books\?page=(\d+)$/, async function (page) {
  this.response = await httpGet(this.baseUrl, '/books?page=' + page);
});

When(/^I send GET \/books\?sort=([a-z_]+)$/, async function (sort) {
  this.response = await httpGet(this.baseUrl, '/books?sort=' + sort);
});

When(/^I send GET \/books\?order=([a-z]+)$/, async function (order) {
  this.response = await httpGet(this.baseUrl, '/books?order=' + order);
});

When(/^I send GET \/books\?page=([a-zA-Z]+)$/, async function (page) {
  this.response = await httpGet(this.baseUrl, '/books?page=' + page);
});

When(/^I send GET \/books\?limit=(\d+)$/, async function (limit) {
  this.response = await httpGet(this.baseUrl, '/books?limit=' + limit);
});

Then(/^the response status is (\d+)$/, function (status) {
  assert.equal(this.response.status, parseInt(status, 10),
    'Expected status ' + status + ', got ' + this.response.status + '. Body: ' + JSON.stringify(this.response.body));
});

Then('the response body is a JSON object with keys: total, page, limit, data', function () {
  const body = this.response.body;
  assert.ok(typeof body === 'object' && !Array.isArray(body), 'body must be an object');
  assert.ok('total' in body, 'body must have total');
  assert.ok('page' in body, 'body must have page');
  assert.ok('limit' in body, 'body must have limit');
  assert.ok('data' in body, 'body must have data');
});

Then(/^total equals (\d+)$/, function (expected) {
  assert.equal(this.response.body.total, parseInt(expected, 10));
});

Then(/^page equals (\d+)$/, function (expected) {
  assert.equal(this.response.body.page, parseInt(expected, 10));
});

Then(/^limit equals (\d+)$/, function (expected) {
  assert.equal(this.response.body.limit, parseInt(expected, 10));
});

Then(/^data contains all (\d+) books sorted by title ascending$/, function (count) {
  const data = this.response.body.data;
  assert.equal(data.length, parseInt(count, 10));
  assert.equal(data[0].title, 'Accelerate');
  assert.equal(data[data.length - 1].title, 'The Pragmatic Programmer');
});

Then(/^data contains exactly (\d+) books \(books \d+ and \d+ when sorted by title asc\)$/, function (count) {
  const data = this.response.body.data;
  assert.equal(data.length, parseInt(count, 10));
  assert.equal(data[0].title, 'Refactoring');
  assert.equal(data[1].title, 'The Pragmatic Programmer');
});

Then(/^data is ordered by author ascending \(case-insensitive\)$/, function () {
  const data = this.response.body.data;
  assert.equal(data[0].author, 'Andrew Hunt');
  assert.equal(data[data.length - 1].author, 'Nicole Forsgren');
});

Then('data is ordered by year descending', function () {
  const data = this.response.body.data;
  assert.equal(data[0].year, 2018);
  assert.equal(data[1].year, 2017);
});

Then('data is an empty array', function () {
  assert.deepStrictEqual(this.response.body.data, []);
});

Then('the response body contains an "error" field with a descriptive message', function () {
  assert.ok(
    typeof this.response.body.error === 'string' && this.response.body.error.length > 0,
    'Expected error string, got: ' + JSON.stringify(this.response.body)
  );
});

function httpGet(baseUrl, path) {
  return new Promise((resolve, reject) => {
    http.get(baseUrl + path, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) }));
    }).on('error', reject);
  });
}
