# Fish syntax highlighting

Use **fish** as the language ID for Fish.

~~~fish
set speeds 21 42
for speed in $speeds
  echo "Speed $speed"
end
~~~

[Edit this example](https://hayasa.warenek.com/#lang=fish) · [Compare with Shiki](https://hayasa.warenek.com/#lang=fish&view=compare)

## Render Fish in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/fish'

const html = renderHtml({
  content: "set speeds 21 42\nfor speed in $speeds\n  echo \"Speed $speed\"\nend",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use fish as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
