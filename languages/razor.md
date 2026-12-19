# ASP.NET Razor syntax highlighting

Use **razor** as the language ID for ASP.NET Razor.

~~~razor
@foreach (var flight in Model.Flights) {
    <li>@flight.Name</li>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=razor) · [Compare with Shiki](https://hayasa.warenek.com/#lang=razor&view=compare)

## Render ASP.NET Razor in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/razor'

const html = renderHtml({
  content: "@foreach (var flight in Model.Flights) {\n    <li>@flight.Name</li>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use razor as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
