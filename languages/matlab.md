# MATLAB syntax highlighting

Use **matlab** as the language ID for MATLAB.

~~~matlab
x = [3 5];
y = [4 12];
disp(sqrt(x.^2 + y.^2))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=matlab) · [Compare with Shiki](https://hayasa.warenek.com/#lang=matlab&view=compare)

## Render MATLAB in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/matlab'

const html = renderHtml({
  content: "x = [3 5];\ny = [4 12];\ndisp(sqrt(x.^2 + y.^2))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use matlab as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
