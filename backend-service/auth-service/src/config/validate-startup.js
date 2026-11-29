const required = ['DATABASE_URL', 'JWT_SECRET'];
const missing = required.filter(name => !process.env[name]?.trim());

if (missing.length) {
  throw new Error(`Auth service configuration is missing ${missing.join(', ')}`);
}

if (process.env.NODE_ENV === 'production') {
  const secret = process.env.JWT_SECRET.trim();
  const placeholder = /change[-_ ]?(?:me|this|in[-_ ]?production)|your[-_ ]?(?:super[-_ ]?)?(?:secret|jwt)/i;

  if (secret.length < 32 || placeholder.test(secret)) {
    throw new Error('Auth service JWT_SECRET must be a randomly generated value of at least 32 characters in production');
  }
}
