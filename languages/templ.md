# Templ syntax highlighting

Use **templ** as the language ID for Templ.

~~~templ
package flight

templ Pilot(name string) {
    <strong>{ name }</strong>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=templ) · [Compare with Shiki](https://hayasa.warenek.com/#lang=templ&view=compare)

## Render Templ in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/templ'

const html = renderHtml({
  content: "package flight\n\ntempl Pilot(name string) {\n    <strong>{ name }</strong>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use templ as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
