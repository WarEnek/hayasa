# GDShader syntax highlighting

Use **gdshader** as the language ID for GDShader.

~~~gdshader
shader_type canvas_item;
void fragment() {
    COLOR = vec4(UV, 0.5, 1.0);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gdshader) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gdshader&view=compare)

## Render GDShader in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gdshader'

const html = renderHtml({
  content: "shader_type canvas_item;\nvoid fragment() {\n    COLOR = vec4(UV, 0.5, 1.0);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gdshader as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
