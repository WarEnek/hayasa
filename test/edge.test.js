import { afterEach, expect, it, vi } from 'vitest';
import edge from '../site/edge.mjs';

afterEach(() => vi.unstubAllGlobals());

it.each([
  ['/', '*/*', '/'],
  ['/', 'text/markdown', '/index.md'],
  ['/api', 'text/html, text/markdown;q=0.3', '/api.html'],
  ['/api', 'text/markdown;q=0, */*', '/api.html'],
  ['/agents', 'text/markdown, text/html;q=0.2', '/agents.md'],
  ['/docs.html.md', '*/*', '/docs.md'],
  ['/docs.md', 'text/html', '/docs.md'],
  ['/languages/powershell', 'text/html', '/languages/powershell.html'],
  ['/languages/objective-c', 'text/markdown', '/languages/objective-c.md'],
  ['/integrations/react', 'text/html', '/integrations/react.html'],
  ['/guides/shiki-alternative', 'text/markdown', '/guides/shiki-alternative.md'],
  ['/app.js', 'text/markdown', '/app.js'],
])('serves %s with %s as %s', async (path, accept, expected) => {
  const base = 'https://hayasa.warenek.com';
  vi.stubGlobal('fetch', async request => new Response(request.url, { headers: { Vary: 'Accept-Encoding' } }));
  const response = await edge.fetch(new Request(base + path, { headers: { accept } }));
  expect(await response.text()).toBe(base + expected);
  expect(response.headers.get('Vary')).toContain('Accept-Encoding');
  if (path === '/app.js') return expect(response.headers.has('Link')).toBe(false);
  if (!path.endsWith('.md')) expect(response.headers.get('Vary')).toMatch(/\bAccept(,|$)/);
  if (expected.endsWith('.md')) expect(response.headers.get('Content-Type')).toContain('text/markdown');
  else expect(response.headers.get('Link')).toContain('rel="alternate"; type="text/markdown"');
});

it.each(['/api.html', '/api/', '/index.html', '/index'])('redirects %s permanently', async path => {
  const response = await edge.fetch(new Request('https://hayasa.warenek.com' + path + '?ref=share'));
  expect(response.status).toBe(301);
  expect(response.headers.get('Location')).toBe('https://hayasa.warenek.com' + (path.startsWith('/index') ? '/' : '/api') + '?ref=share');
});
