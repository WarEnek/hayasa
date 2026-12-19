# Blade syntax highlighting

Use **blade** as the language ID for Blade.

~~~blade
@foreach ($flights as $flight)
  <li>{{ $flight->name }}</li>
@endforeach
~~~

[Edit this example](https://hayasa.warenek.com/#lang=blade) · [Compare with Shiki](https://hayasa.warenek.com/#lang=blade&view=compare)

## Render Blade in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/blade'

const html = renderHtml({
  content: "@foreach ($flights as $flight)\n  <li>{{ $flight->name }}</li>\n@endforeach",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use blade as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
