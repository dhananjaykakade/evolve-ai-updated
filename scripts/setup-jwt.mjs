import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function setupJwtSecret(root, supplied = process.env.JWT_SECRET) {
  const services = ['auth-service', 'teacher-service', 'student-service'];
  const existing = services.filter(service => existsSync(join(root, 'backend-service', service, '.env')));

  if (existing.length === services.length) return '';

  if (supplied) {
    if (!/^[A-Za-z0-9_+/=.-]{32,}$/.test(supplied)) {
      throw new Error('For setup, provide JWT_SECRET with at least 32 dotenv-safe characters, or configure the service env files manually');
    }
    return supplied;
  }

  if (existing.length) {
    throw new Error('Some service env files already exist. Set JWT_SECRET to the shared value used by those services before running setup, or configure the missing files manually');
  }

  return randomBytes(32).toString('base64url');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.stdout.write(setupJwtSecret(process.cwd()));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
