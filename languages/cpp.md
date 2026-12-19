# C++ syntax highlighting

Use **cpp** as the language ID for C++. Supported aliases include c++.

~~~cpp
#include <iostream>
#include <cmath>

int main() {
    std::cout << std::hypot(3, 4);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cpp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cpp&view=compare)

## Render C++ in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cpp'

const html = renderHtml({
  content: "#include <iostream>\n#include <cmath>\n\nint main() {\n    std::cout << std::hypot(3, 4);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use c++ as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
