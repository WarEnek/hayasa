# Desktop syntax highlighting

Use **desktop** as the language ID for Desktop.

~~~desktop
[Desktop Entry]
Type=Application
Name=Flight Log
Exec=flight-log
~~~

[Edit this example](https://hayasa.warenek.com/#lang=desktop) · [Compare with Shiki](https://hayasa.warenek.com/#lang=desktop&view=compare)

## Render Desktop in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/desktop'

const html = renderHtml({
  content: "[Desktop Entry]\nType=Application\nName=Flight Log\nExec=flight-log",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use desktop as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
