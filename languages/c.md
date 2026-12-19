# C syntax highlighting

Use **c** as the language ID for C.

~~~c
#include <stdio.h>

int main(void) {
    puts("Hello, Hayasa!");
    return 0;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=c) · [Compare with Shiki](https://hayasa.warenek.com/#lang=c&view=compare)

## Render C in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/c'

const html = renderHtml({
  content: "#include <stdio.h>\n\nint main(void) {\n    puts(\"Hello, Hayasa!\");\n    return 0;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use c as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
