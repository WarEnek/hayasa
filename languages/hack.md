# Hack syntax highlighting

Use **hack** as the language ID for Hack.

~~~hack
<?hh
function distance(int $speed, int $time): int {
  return $speed * $time;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hack) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hack&view=compare)

## Render Hack in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hack'

const html = renderHtml({
  content: "<?hh\nfunction distance(int $speed, int $time): int {\n  return $speed * $time;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hack as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
