# Stan syntax highlighting

Use **stan** as the language ID for Stan.

~~~stan
parameters { real mu; }
model { mu ~ normal(0, 1); }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=stan)

## Render Stan in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/stan'

const html = renderHtml({
  content: "parameters { real mu; }\nmodel { mu ~ normal(0, 1); }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use stan as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
