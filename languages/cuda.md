# CUDA C++ syntax highlighting

Use **cuda** as the language ID for CUDA C++. Supported aliases include cu.

~~~cuda
__global__ void clear(float *a) {
  a[blockIdx.x * blockDim.x + threadIdx.x] = 0;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cuda)

## Render CUDA C++ in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cuda'

const html = renderHtml({
  content: "__global__ void clear(float *a) {\n  a[blockIdx.x * blockDim.x + threadIdx.x] = 0;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cu as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
