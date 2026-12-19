# SAS syntax highlighting

Use **sas** as the language ID for SAS.

~~~sas
data flight;
  speed = 42;
  distance = speed * 2;
run;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sas) · [Compare with Shiki](https://hayasa.warenek.com/#lang=sas&view=compare)

## Render SAS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sas'

const html = renderHtml({
  content: "data flight;\n  speed = 42;\n  distance = speed * 2;\nrun;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use sas as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
