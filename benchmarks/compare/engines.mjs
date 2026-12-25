export const ids = ['javascript', 'typescript', 'python', 'sql', 'html', 'css', 'rust', 'json'];
export const packages = {
  Hayasa: '@warenek/hayasa',
  'Hayasa Compact': '@warenek/hayasa',
  Prism: 'prismjs',
  'Highlight.js': 'highlight.js',
  'Sugar High': 'sugar-high',
  'Speed Highlight': '@speed-highlight/core',
  'Shiki JS': 'shiki',
  'Shiki WASM': 'shiki',
  'Starry Night': '@wooorm/starry-night',
  Lezer: '@lezer/highlight',
  Lowlight: 'lowlight',
  Refractor: 'refractor',
  'React Prism': 'react-syntax-highlighter',
  'React HLJS': 'react-syntax-highlighter',
};

const wrap = (html) => '<pre><code>' + html + '</code></pre>';
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const alias = (id, prism) => (id === 'html' ? (prism ? 'markup' : 'xml') : id);

export async function load(name) {
  if (name === 'Published' || name === 'Previous') {
    const { renderHtml } = name === 'Published'
      ? await import('./node_modules/@warenek/hayasa/dist/eight.js')
      : await import(process.env.HAYASA_PREVIOUS);
    return (language, content) => renderHtml({ language, content, theme: 'dark' });
  }
  if (name === 'Hayasa Compact') {
    const { renderHtml } = await import('../../dist/eight-compact.js');
    return (language, content) => renderHtml({ language, content, theme: 'dark' });
  }
  if (name === 'Hayasa') {
    const { renderHtml } = process.env.HAYASA_SITE === '1'
      ? await import('../../dist/eight.js')
      : await import('@warenek/hayasa/eight');
    return (language, content) => renderHtml({ language, content, theme: 'dark' });
  }
  if (name === 'Sugar High') {
    const { highlight } = await import('sugar-high');
    return (lang, s) => wrap(highlight(s, { lang }));
  }
  if (name === 'Speed Highlight') {
    const { highlightHTML } = await import('@speed-highlight/core');
    const names = { javascript: 'js', typescript: 'ts', python: 'py', rust: 'rs' };
    const definitions = {};
    for (const id of ids)
      definitions[id] = (
        await import('@speed-highlight/core/languages/' + (names[id] || id) + '.js')
      ).default;
    return async (id, s) => wrap(await highlightHTML(s, definitions[id], { block: false }));
  }
  if (name === 'Prism') {
    const { default: p } = await import('prismjs');
    const { default: register } = await import('prismjs/components/index.js');
    register(ids.filter((id) => !p.languages[id]));
    return (id, s) => wrap(p.highlight(s, p.languages[id], id));
  }
  if (name === 'Highlight.js') {
    const { default: h } = await import('highlight.js/lib/core');
    for (const id of ids)
      h.registerLanguage(
        alias(id, false),
        (await import('highlight.js/lib/languages/' + alias(id, false))).default,
      );
    return (language, s) => wrap(h.highlight(s, { language }).value);
  }
  if (name.startsWith('Shiki')) {
    const { createHighlighterCore } = await import('shiki/core');
    const engine =
      name === 'Shiki JS'
        ? (await import('shiki/engine/javascript')).createJavaScriptRegexEngine()
        : (await import('shiki/engine/oniguruma')).createOnigurumaEngine(import('shiki/wasm'));
    const h = await createHighlighterCore({
      engine,
      themes: [import('shiki/themes/github-dark.mjs')],
      langs: ids.map((id) => import('shiki/langs/' + id + '.mjs')),
    });
    return (lang, s) => h.codeToHtml(s, { lang, theme: 'github-dark', tokenizeTimeLimit: 10000 });
  }
  if (name === 'Lezer') {
    const { classHighlighter, highlightCode } = await import('@lezer/highlight');
    const parsers = {};
    for (const id of ids) {
      if (id === 'typescript') parsers[id] = parsers.javascript.configure({ dialect: 'ts' });
      else if (id === 'sql') parsers[id] = (await import('@codemirror/lang-sql')).StandardSQL.language.parser;
      else parsers[id] = (await import('@lezer/' + id)).parser;
    }
    return (id, s) => {
      let html = '';
      highlightCode(
        s,
        parsers[id].parse(s),
        classHighlighter,
        (text, cls) => {
          html += cls ? '<span class="' + cls + '">' + escape(text) + '</span>' : escape(text);
        },
        () => {
          html += '\n';
        },
      );
      return wrap(html);
    };
  }
  if (name.startsWith('React')) {
    const prism = name === 'React Prism';
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const component = (
      await import('react-syntax-highlighter/dist/cjs/' + (prism ? 'prism-light' : 'light') + '.js')
    ).default.default;
    for (const id of ids) {
      const key = alias(id, prism);
      const grammar = await import(
        'react-syntax-highlighter/dist/cjs/languages/' + (prism ? 'prism' : 'hljs') + '/' + key + '.js'
      );
      component.registerLanguage(key, grammar.default.default);
    }
    return (id, s) =>
      renderToStaticMarkup(
        createElement(component, { language: alias(id, prism), useInlineStyles: false }, s),
      );
  }
  const { toHtml } = await import('hast-util-to-html');
  if (name === 'Starry Night') {
    const { createStarryNight } = await import('@wooorm/starry-night');
    const scopes = { javascript: 'source.js', typescript: 'source.ts', html: 'text.html.basic' };
    const scope = (id) => scopes[id] || 'source.' + id;
    const grammars = await Promise.all(
      ids.map(async (id) => (await import('@wooorm/starry-night/' + scope(id))).default),
    );
    const h = await createStarryNight(grammars);
    return (id, s) => wrap(toHtml(h.highlight(s, scope(id))));
  }
  const prism = name === 'Refractor';
  const h = prism ? (await import('refractor/core')).refractor : (await import('lowlight')).createLowlight();
  for (const id of ids) {
    const key = alias(id, prism);
    if (prism) h.register((await import('refractor/' + key)).default);
    else h.register(key, (await import('highlight.js/lib/languages/' + key)).default);
  }
  return (id, s) => wrap(toHtml(prism ? h.highlight(s, alias(id, true)) : h.highlight(id, s)));
}
