# Python syntax highlighting

Use **python** as the language ID for Python. Supported aliases include py.

~~~python
from math import hypot

def glide(start, end):
    x, y = start
    return hypot(end[0] - x, end[1] - y)

distance = glide((0, 0), (3, 4))
print(f"Distance: {distance}")
~~~

[Edit this example](https://hayasa.warenek.com/#lang=python) · [Compare with Shiki](https://hayasa.warenek.com/#lang=python&view=compare)

## Render Python in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/python'

const html = renderHtml({
  content: "from math import hypot\n\ndef glide(start, end):\n    x, y = start\n    return hypot(end[0] - x, end[1] - y)\n\ndistance = glide((0, 0), (3, 4))\nprint(f\"Distance: {distance}\")",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use py as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
