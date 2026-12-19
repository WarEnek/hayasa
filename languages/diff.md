# Diff syntax highlighting

Use **diff** as the language ID for Diff.

~~~diff
@@ -1,2 +1,2 @@
-const speed = 20
+const speed = 42
 console.log(speed)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=diff) · [Compare with Shiki](https://hayasa.warenek.com/#lang=diff&view=compare)

## Render Diff in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/diff'

const html = renderHtml({
  content: "@@ -1,2 +1,2 @@\n-const speed = 20\n+const speed = 42\n console.log(speed)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use diff as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
