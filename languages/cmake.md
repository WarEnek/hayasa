# CMake syntax highlighting

Use **cmake** as the language ID for CMake.

~~~cmake
cmake_minimum_required(VERSION 3.20)
project(Glide LANGUAGES CXX)
add_executable(glide main.cpp)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cmake) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cmake&view=compare)

## Render CMake in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cmake'

const html = renderHtml({
  content: "cmake_minimum_required(VERSION 3.20)\nproject(Glide LANGUAGES CXX)\nadd_executable(glide main.cpp)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cmake as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
