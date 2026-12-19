# Java syntax highlighting

Use **java** as the language ID for Java.

~~~java
class Flight {
    public static void main(String[] args) {
        System.out.println(Math.hypot(3, 4));
    }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=java) · [Compare with Shiki](https://hayasa.warenek.com/#lang=java&view=compare)

## Render Java in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/java'

const html = renderHtml({
  content: "class Flight {\n    public static void main(String[] args) {\n        System.out.println(Math.hypot(3, 4));\n    }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use java as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
