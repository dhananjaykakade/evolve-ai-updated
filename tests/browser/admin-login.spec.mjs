import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === baseURL) return route.continue();
    return route.abort();
  });
});

test('redirects visitors without a session from the admin dashboard to login', async ({ page }) => {
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Admin Login' })).toBeVisible();
});

test('rejects invalid form inputs before sending a login request', async ({ page }) => {
  let requests = 0;
  await page.route('**/auth/admin/login', route => {
    requests += 1;
    return route.abort();
  });
  await page.goto('/login');
  await page.getByLabel('Email').fill('invalid-address');
  await page.getByLabel('Password').fill('short');
  await page.getByRole('main').getByRole('button', { name: 'Login', exact: true }).click();

  await expect(page.getByText('Please enter a valid email address')).toBeVisible();
  await expect(page.getByText('Password must be at least 6 characters')).toBeVisible();
  expect(requests).toBe(0);
});

test('shows a rejected login response without storing a session', async ({ page, baseURL }) => {
  const email = 'admin@example.test';
  const password = 'fixture-password';
  await page.route('**/auth/admin/login', route => route.fulfill({
    status: 401,
    headers: { 'access-control-allow-origin': baseURL },
    json: { message: 'Invalid credentials' },
  }));
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  const [response] = await Promise.all([
    page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/auth/admin/login')),
    page.getByRole('main').getByRole('button', { name: 'Login', exact: true }).click(),
  ]);
  expect(response.status()).toBe(401);
  expect(response.request().postDataJSON()).toEqual({ email, password });
  await expect(page.getByText('Invalid email or password', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => localStorage.getItem('authToken'))).toBeNull();
});
