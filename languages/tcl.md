# Tcl syntax highlighting

Use **tcl** as the language ID for Tcl.

~~~tcl
proc distance {s t} {
    return [expr {$s * $t}]
}
puts [distance 6 7]
~~~

[Edit this example](https://hayasa.warenek.com/#lang=tcl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=tcl&view=compare)

## Render Tcl in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/tcl'

const html = renderHtml({
  content: "proc distance {s t} {\n    return [expr {$s * $t}]\n}\nputs [distance 6 7]",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tcl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
