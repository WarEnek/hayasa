# OpenCL C syntax highlighting

Use **opencl** as the language ID for OpenCL C.

~~~opencl
__kernel void clear(__global float *a) {
  a[get_global_id(0)] = 0.0f;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=opencl)

## Render OpenCL C in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/opencl'

const html = renderHtml({
  content: "__kernel void clear(__global float *a) {\n  a[get_global_id(0)] = 0.0f;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use opencl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
