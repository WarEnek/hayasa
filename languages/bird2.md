# BIRD2 Configuration syntax highlighting

Use **bird2** as the language ID for BIRD2 Configuration. Supported aliases include bird.

~~~bird2
router id 192.0.2.1;
protocol device { scan time 10; }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bird2) · [Compare with Shiki](https://hayasa.warenek.com/#lang=bird2&view=compare)

## Render BIRD2 Configuration in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bird2'

const html = renderHtml({
  content: "router id 192.0.2.1;\nprotocol device { scan time 10; }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bird as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
