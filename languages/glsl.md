# GLSL syntax highlighting

Use **glsl** as the language ID for GLSL.

~~~glsl
uniform vec3 sky;
out vec4 color;
void main() {
    color = vec4(sky, 1.0);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=glsl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=glsl&view=compare)

## Render GLSL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/glsl'

const html = renderHtml({
  content: "uniform vec3 sky;\nout vec4 color;\nvoid main() {\n    color = vec4(sky, 1.0);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use glsl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
