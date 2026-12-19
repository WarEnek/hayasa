# OpenSCAD syntax highlighting

Use **openscad** as the language ID for OpenSCAD. Supported aliases include scad.

~~~openscad
radius = 42;
difference() {
  sphere(r = radius);
  sphere(r = radius - 2);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=openscad) · [Compare with Shiki](https://hayasa.warenek.com/#lang=openscad&view=compare)

## Render OpenSCAD in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/openscad'

const html = renderHtml({
  content: "radius = 42;\ndifference() {\n  sphere(r = radius);\n  sphere(r = radius - 2);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use scad as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
