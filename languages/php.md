# PHP syntax highlighting

Use **php** as the language ID for PHP.

~~~php
<?php
function glide(float $x, float $y): float {
    return hypot($x, $y);
}

echo glide(3, 4);
~~~

[Edit this example](https://hayasa.warenek.com/#lang=php) · [Compare with Shiki](https://hayasa.warenek.com/#lang=php&view=compare)

## Render PHP in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/php'

const html = renderHtml({
  content: "<?php\nfunction glide(float $x, float $y): float {\n    return hypot($x, $y);\n}\n\necho glide(3, 4);",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use php as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
