# ShaderLab syntax highlighting

Use **shaderlab** as the language ID for ShaderLab. Supported aliases include shader.

~~~shaderlab
Shader "Flight/Sky" {
  SubShader {
    Pass { Color (0.3, 0.5, 1, 1) }
  }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=shaderlab) · [Compare with Shiki](https://hayasa.warenek.com/#lang=shaderlab&view=compare)

## Render ShaderLab in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/shaderlab'

const html = renderHtml({
  content: "Shader \"Flight/Sky\" {\n  SubShader {\n    Pass { Color (0.3, 0.5, 1, 1) }\n  }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use shader as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
