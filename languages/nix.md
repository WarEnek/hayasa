# Nix syntax highlighting

Use **nix** as the language ID for Nix.

~~~nix
let speed = 42;
in { distance = speed * 2; }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nix) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nix&view=compare)

## Render Nix in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nix'

const html = renderHtml({
  content: "let speed = 42;\nin { distance = speed * 2; }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nix as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
