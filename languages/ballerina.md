# Ballerina syntax highlighting

Use **ballerina** as the language ID for Ballerina.

~~~ballerina
import ballerina/io;
public function main() {
    io:println("Ready to glide");
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ballerina) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ballerina&view=compare)

## Render Ballerina in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ballerina'

const html = renderHtml({
  content: "import ballerina/io;\npublic function main() {\n    io:println(\"Ready to glide\");\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ballerina as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
