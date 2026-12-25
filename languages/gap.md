# GAP syntax highlighting

Use **gap** as the language ID for GAP.

~~~gap
double := function(x)
  if x = 0 then return 0; fi;
  return 2*x;
end;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gap)

## Render GAP in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gap'

const html = renderHtml({
  content: "double := function(x)\n  if x = 0 then return 0; fi;\n  return 2*x;\nend;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gap as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
