# C# syntax highlighting

Use **csharp** as the language ID for C#. Supported aliases include c#, cs.

~~~csharp
using System;

var distance = Math.Sqrt(3 * 3 + 4 * 4);
Console.WriteLine(distance);
~~~

[Edit this example](https://hayasa.warenek.com/#lang=csharp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=csharp&view=compare)

## Render C# in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/csharp'

const html = renderHtml({
  content: "using System;\n\nvar distance = Math.Sqrt(3 * 3 + 4 * 4);\nConsole.WriteLine(distance);",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use c# as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
