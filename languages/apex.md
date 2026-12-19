# Apex syntax highlighting

Use **apex** as the language ID for Apex.

~~~apex
public class Flight {
    public static Integer speed() { return 42; }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=apex) · [Compare with Shiki](https://hayasa.warenek.com/#lang=apex&view=compare)

## Render Apex in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/apex'

const html = renderHtml({
  content: "public class Flight {\n    public static Integer speed() { return 42; }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use apex as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
