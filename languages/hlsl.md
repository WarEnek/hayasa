# HLSL syntax highlighting

Use **hlsl** as the language ID for HLSL.

~~~hlsl
float4 main(float2 uv : TEXCOORD) : SV_Target {
    return float4(uv, 0.5, 1.0);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hlsl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hlsl&view=compare)

## Render HLSL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hlsl'

const html = renderHtml({
  content: "float4 main(float2 uv : TEXCOORD) : SV_Target {\n    return float4(uv, 0.5, 1.0);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hlsl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
