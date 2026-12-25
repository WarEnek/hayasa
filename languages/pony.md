# Pony syntax highlighting

Use **pony** as the language ID for Pony.

~~~pony
actor Main
  new create(env: Env) =>
    env.out.print("Ready")
~~~

[Edit this example](https://hayasa.warenek.com/#lang=pony)

## Render Pony in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/pony'

const html = renderHtml({
  content: "actor Main\n  new create(env: Env) =>\n    env.out.print(\"Ready\")",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use pony as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
