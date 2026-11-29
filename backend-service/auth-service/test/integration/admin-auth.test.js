import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { authenticateAdmin } from '../../src/middlewares/auth.js';

const key = randomBytes(32).toString('hex');
const account = { id: 'fixture-admin', email: 'admin@example.test', type: 'admin' };
const originalKey = process.env.JWT_SECRET;
let server;
let url;

before(async () => {
  process.env.JWT_SECRET = key;
  const app = express();
  app.get('/admin', authenticateAdmin, (req, res) => res.json(req.user));
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = `http://127.0.0.1:${server.address().port}/admin`;
});

after(async () => {
  if (originalKey === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalKey;
  if (server?.listening) {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

test('admin middleware returns 401 when credentials are missing', async () => {
  const response = await fetch(url);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).success, false);
});

test('admin middleware returns 401 for an expired token', async () => {
  const token = jwt.sign({ ...account, exp: 1 }, key, { noTimestamp: true });
  const response = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(response.status, 401);
  assert.equal((await response.json()).message, 'Unauthorized access');
});

test('admin middleware denies a signed student token', async () => {
  const token = jwt.sign({ ...account, type: 'student' }, key);
  const response = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).success, false);
});

test('admin middleware forwards the verified admin identity', async () => {
  const token = jwt.sign(account, key);
  const response = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), account);
});
