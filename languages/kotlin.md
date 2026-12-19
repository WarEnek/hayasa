# Kotlin syntax highlighting

Use **kotlin** as the language ID for Kotlin. Supported aliases include kt, kts.

~~~kotlin
fun main() {
    println("Hello, Hayasa!")
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=kotlin) · [Compare with Shiki](https://hayasa.warenek.com/#lang=kotlin&view=compare)

## Render Kotlin in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/kotlin'

const html = renderHtml({
  content: "fun main() {\n    println(\"Hello, Hayasa!\")\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use kt as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
