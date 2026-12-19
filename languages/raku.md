# Raku syntax highlighting

Use **raku** as the language ID for Raku. Supported aliases include perl6.

~~~raku
sub distance(Int $s, Int $t) { $s * $t }
say distance(6, 7);
~~~

[Edit this example](https://hayasa.warenek.com/#lang=raku) · [Compare with Shiki](https://hayasa.warenek.com/#lang=raku&view=compare)

## Render Raku in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/raku'

const html = renderHtml({
  content: "sub distance(Int $s, Int $t) { $s * $t }\nsay distance(6, 7);",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use perl6 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
