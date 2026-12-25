# Arduino syntax highlighting

Use **arduino** as the language ID for Arduino. Supported aliases include ino.

~~~arduino
void setup() { pinMode(LED_BUILTIN, OUTPUT); }
void loop() { digitalWrite(LED_BUILTIN, HIGH); }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=arduino)

## Render Arduino in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/arduino'

const html = renderHtml({
  content: "void setup() { pinMode(LED_BUILTIN, OUTPUT); }\nvoid loop() { digitalWrite(LED_BUILTIN, HIGH); }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ino as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
