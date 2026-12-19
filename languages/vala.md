# Vala syntax highlighting

Use **vala** as the language ID for Vala.

~~~vala
void main () {
    int speed = 42;
    print ("%d", speed);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vala) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vala&view=compare)

## Render Vala in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vala'

const html = renderHtml({
  content: "void main () {\n    int speed = 42;\n    print (\"%d\", speed);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vala as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
