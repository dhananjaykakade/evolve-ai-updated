import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setupJwtSecret } from '../../../scripts/setup-jwt.mjs';

const validator = fileURLToPath(new URL('../src/config/validate-startup.js', import.meta.url));
const dbUrl = 'postgresql://localhost/test';

function validate(env) {
  return spawnSync(process.execPath, [validator], { encoding: 'utf8', env: { ...process.env, ...env } });
}

test('startup reports missing configuration without echoing configured values', () => {
  const result = validate({ NODE_ENV: 'development', JWT_SECRET: '', DATABASE_URL: dbUrl });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /configuration is missing JWT_SECRET/);
  assert.equal(result.stderr.includes(dbUrl), false);
});

test('production startup rejects a long placeholder and accepts a generated value', () => {
  const env = { NODE_ENV: 'production', DATABASE_URL: dbUrl };
  const placeholder = 'your-jwt-key-change-this-before-production';
  const denied = validate({ ...env, JWT_SECRET: placeholder });
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /JWT_SECRET must be a randomly generated value/);
  assert.equal(denied.stderr.includes(placeholder), false);
  assert.equal(validate({ ...env, JWT_SECRET: randomBytes(32).toString('base64url') }).status, 0);
});

test('fresh setup generates a new JWT secret and partial setup requires an explicit shared value', t => {
  const root = mkdtempSync(join(tmpdir(), 'evolve-setup-jwt-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const generated = setupJwtSecret(root, '');
  assert.match(generated, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(setupJwtSecret(root, ''), generated);

  const auth = join(root, 'backend-service', 'auth-service');
  mkdirSync(auth, { recursive: true });
  writeFileSync(join(auth, '.env'), '');
  assert.throws(() => setupJwtSecret(root, ''), /Some service env files already exist/);
  assert.equal(setupJwtSecret(root, generated), generated);
});
