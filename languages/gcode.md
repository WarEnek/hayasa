# G-code syntax highlighting

Use **gcode** as the language ID for G-code.

~~~gcode
G21 ; millimeters
G90
G1 X10 Y20 F300
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gcode)

## Render G-code in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gcode'

const html = renderHtml({
  content: "G21 ; millimeters\nG90\nG1 X10 Y20 F300",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gcode as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
