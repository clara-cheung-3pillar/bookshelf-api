const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { createApp } = require('../src/app');

let server;
let baseUrl;

before(() => new Promise((resolve) => {
  server = createApp().listen(0, () => {
    baseUrl = `http://localhost:${server.address().port}`;
    resolve();
  });
}));

after(() => new Promise((resolve) => server.close(resolve)));

test('GET /health returns 200 with {"status":"ok"}', async () => {
  const response = await new Promise((resolve, reject) => {
    http.get(`${baseUrl}/health`, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    }).on('error', reject);
  });
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});
