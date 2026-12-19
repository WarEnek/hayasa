# Groovy syntax highlighting

Use **groovy** as the language ID for Groovy.

~~~groovy
def speeds = [21, 42]
speeds.each { speed -> println "Speed $speed" }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=groovy) · [Compare with Shiki](https://hayasa.warenek.com/#lang=groovy&view=compare)

## Render Groovy in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/groovy'

const html = renderHtml({
  content: "def speeds = [21, 42]\nspeeds.each { speed -> println \"Speed $speed\" }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use groovy as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
