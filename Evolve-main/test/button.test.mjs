import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('shared Button preserves native control and link semantics', async t => {
  const vite = await createServer({
    mode: 'test',
    envFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => vite.close());
  const { Button } = await vite.ssrLoadModule('/src/components/ui/button.tsx');

  await t.test('renders a disabled submit button with visible text', () => {
    const button = renderToStaticMarkup(createElement(Button, { type: 'submit', disabled: true }, 'Sign in'));
    assert.match(button, /^<button\b[^>]*\btype="submit"/);
    assert.match(button, /\bdisabled=""/);
    assert.match(button, />Sign in<\/button>$/);
  });

  await t.test('renders a single native link with its destination and accessible name', () => {
    const link = createElement('a', { href: '/register', 'aria-label': 'Create account' }, 'Register');
    const button = renderToStaticMarkup(createElement(Button, { asChild: true }, link));
    assert.match(button, /^<a\b[^>]*\bhref="\/register"/);
    assert.match(button, /\baria-label="Create account"/);
    assert.match(button, />Register<\/a>$/);
    assert.doesNotMatch(button, /<button\b/);
  });
});
