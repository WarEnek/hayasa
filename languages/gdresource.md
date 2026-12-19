# GDResource syntax highlighting

Use **gdresource** as the language ID for GDResource. Supported aliases include tscn, tres.

~~~gdresource
[gd_resource type="Curve" format=3]

[resource]
max_value = 42.0
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gdresource) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gdresource&view=compare)

## Render GDResource in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gdresource'

const html = renderHtml({
  content: "[gd_resource type=\"Curve\" format=3]\n\n[resource]\nmax_value = 42.0",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tscn as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
