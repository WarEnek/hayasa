# Closure Templates syntax highlighting

Use **soy** as the language ID for Closure Templates. Supported aliases include closure-templates.

~~~soy
{namespace flight}
{template hello}
  {@param pilot: string}
  Hello {$pilot}!
{/template}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=soy) · [Compare with Shiki](https://hayasa.warenek.com/#lang=soy&view=compare)

## Render Closure Templates in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/soy'

const html = renderHtml({
  content: "{namespace flight}\n{template hello}\n  {@param pilot: string}\n  Hello {$pilot}!\n{/template}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use closure-templates as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
