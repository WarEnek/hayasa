# Scala syntax highlighting

Use **scala** as the language ID for Scala.

~~~scala
object Flight extends App {
  val speed = 42
  println(s"Speed $speed")
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=scala) · [Compare with Shiki](https://hayasa.warenek.com/#lang=scala&view=compare)

## Render Scala in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/scala'

const html = renderHtml({
  content: "object Flight extends App {\n  val speed = 42\n  println(s\"Speed $speed\")\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use scala as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
