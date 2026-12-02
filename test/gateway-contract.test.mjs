import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createGateway } from '../dist/services/gateway/app.js';

let app;
let url;
let document;

before(async () => {
  app = await createGateway();
  await app.listen(0, '127.0.0.1');
  url = await app.getUrl();

  const response = await fetch(`${url}/openapi.json`);
  assert.equal(response.status, 200);
  document = await response.json();
});

after(async () => {
  await app?.close();
});

test('Gateway serves Swagger and a contract with resolvable schema references', async () => {
  const response = await fetch(`${url}/docs`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /swagger-ui/);
  assert.equal(document.openapi, '3.0.3');
  assert.equal(document.components.securitySchemes.bearerAuth.bearerFormat, 'JWT');

  const references = JSON.stringify(document).matchAll(/"\$ref":"#\/components\/schemas\/([^\"]+)"/g);
  for (const [, name] of references) {
    assert.ok(Object.hasOwn(document.components.schemas, name), `Missing schema ${name}`);
  }
});

test('the public contract covers the agreed routes and roles', () => {
  const routes = [
    ['/auth/otp/start', 'post', []],
    ['/auth/otp/verify', 'post', []],
    ['/auth/logout', 'post', ['barista', 'visitor']],
    ['/clients', 'post', ['visitor']],
    ['/cups', 'post', ['barista']],
    ['/transactions', 'get', ['barista', 'visitor']],
    ['/cup-lifecycle/take', 'post', ['barista']],
    ['/cup-lifecycle/claim', 'post', ['visitor']],
    ['/cup-lifecycle/return', 'post', ['barista']],
    ['/cup-lifecycle/wash', 'post', ['barista']],
    ['/cup-lifecycle/archive', 'post', ['barista']],
    ['/settlements/weekly', 'get', ['barista']],
  ];

  for (const [path, method, roles] of routes) {
    const operation = document.paths[path]?.[method];
    assert.ok(operation, `${method} ${path}`);
    assert.deepEqual(operation['x-roles'] ?? [], roles, path);
    assert.deepEqual(operation.security, roles.length ? [{ bearerAuth: [] }] : [], path);
  }
});

test('take and claim allow anonymous checkout and later association by QR', () => {
  const { TakeCupRequest, ClaimCupRequest, Transaction } = document.components.schemas;
  const take = document.paths['/cup-lifecycle/take'].post;
  const takeExamples = take.requestBody.content['application/json'].examples;
  const conflicts = take.responses[409].content['application/json'].examples;
  const claim = document.paths['/cup-lifecycle/claim'].post;
  const returned = document.paths['/cup-lifecycle/return'].post;

  assert.deepEqual(TakeCupRequest.required, ['cafe_id', 'taken_at']);
  assert.deepEqual(TakeCupRequest.oneOf.map(({ required }) => required), [['qr_code'], ['cup_id']]);
  assert.equal(TakeCupRequest.properties.client_id.oneOf[0].nullable, true);
  assert.deepEqual(TakeCupRequest.properties.client_id.oneOf[1].enum, ['']);
  assert.equal(takeExamples.anonymous.value.client_id, null);
  assert.equal(takeExamples.confirmWash.value.wash_confirmed, true);
  assert.equal(conflicts.CUP_WASH_CONFIRMATION_REQUIRED.value.code, 'CUP_WASH_CONFIRMATION_REQUIRED');

  assert.deepEqual(ClaimCupRequest.required, ['qr_code', 'transaction_id']);
  assert.equal(Object.hasOwn(ClaimCupRequest.properties, 'client_id'), false);
  assert.equal(Transaction.properties.client_id.nullable, true);
  assert.equal(claim.requestBody.content['application/json'].example.qr_code, takeExamples.anonymous.value.qr_code);
  assert.equal(returned.requestBody.content['application/json'].example.qr_code, takeExamples.anonymous.value.qr_code);
});

test('the weekly report exposes a separate settlement total in JSON and just the table in CSV', () => {
  const report = document.paths['/settlements/weekly'].get;
  const { 'application/json': json, 'text/csv': csv } = report.responses[200].content;

  assert.match(report.parameters.find(({ name }) => name === 'week_start').description, /Europe\/Minsk/);
  assert.equal(json.example.transactions.length, 2);
  assert.equal(json.example.transactions[1].returned_at, null);
  assert.deepEqual(json.example.settlements, [{ debtor_cafe_id: 1, creditor_cafe_id: 2, amount: '10.00' }]);
  assert.equal(csv.example.split('\r\n').length, 3);
  assert.doesNotMatch(csv.example, /debtor_cafe_id/);
});
