const routes = new Set(['docs', 'api', 'languages', 'runtime', 'agents', 'comparisons',
  'ardor-chat', 'hayasa-vs-shiki', 'hayasa-vs-prism', 'hayasa-vs-highlight-js', 'hayasa-vs-speed-highlight']);

// GitHub Pages stores the two representations under different cache keys.
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method)) return fetch(request);
    const slug = url.pathname.slice(1).replace(/\.html(?:\.md)?$|\.md$|\/$/g, '');
    const known = routes.has(slug) || slug === 'index' ||
      /^(languages|integrations|guides)\/[a-z0-9_-]+$/.test(slug);
    const direct = known && url.pathname.endsWith('.md');
    const clean = slug === 'index' ? '/' : '/' + slug;
    if (known && !direct && url.pathname !== clean) {
      url.pathname = clean;
      return Response.redirect(url.href, 301);
    }
    const page = url.pathname === '/' || (known && !direct);
    if (!page && !direct) return fetch(request);
    const md = url.pathname === '/' || slug === 'index' ? '/index.md' : '/' + slug + '.md';
    const html = slug === 'index' || url.pathname === '/' ? '/' : clean;
    const format = direct ? 'markdown' : negotiate(request.headers.get('Accept'));
    if (!format) return new Response(null, { status: 406, headers: { Vary: 'Accept' } });
    const markdown = format === 'markdown';
    url.pathname = markdown ? md : (html === '/' ? '/' : html + '.html');
    const origin = await fetch(new Request(url, request));
    if (origin.status === 404 && markdown) {
      return new Response(request.method === 'HEAD' ? null : '# Page not found\n\n[Documentation](' + url.origin + '/llms.txt)\n',
        { status: 404, headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' } });
    }
    if (!origin.ok && origin.status !== 304) return origin;
    const response = new Response(origin.body, origin);
    if (page) response.headers.append('Vary', 'Accept');
    if (markdown) response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
    response.headers.append('Link', markdown
      ? '<' + url.origin + html + '>; rel="canonical"'
      : '<' + url.origin + md + '>; rel="alternate"; type="text/markdown"');
    return response;
  },
};

function negotiate(accept) {
  const weights = new Map();
  for (const item of (accept || '*/*').toLowerCase().split(',')) {
    const [type, ...params] = item.split(';').map(part => part.trim());
    const q = Number(params.find(part => part.startsWith('q='))?.slice(2) ?? 1);
    weights.set(type, q >= 0 && q <= 1 ? q : 0);
  }
  const fallback = weights.get('text/*') ?? weights.get('*/*') ?? 0;
  const html = weights.get('text/html') ?? fallback;
  const md = weights.get('text/markdown') ?? fallback;
  if (!md && !html) return null;
  return md > html || (md === html && weights.has('text/markdown')) ? 'markdown' : 'html';
}
