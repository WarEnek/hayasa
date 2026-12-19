# Windows Registry Script syntax highlighting

Use **reg** as the language ID for Windows Registry Script.

~~~reg
Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\Software\Flight]
"Speed"=dword:0000002a
~~~

[Edit this example](https://hayasa.warenek.com/#lang=reg) · [Compare with Shiki](https://hayasa.warenek.com/#lang=reg&view=compare)

## Render Windows Registry Script in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/reg'

const html = renderHtml({
  content: "Windows Registry Editor Version 5.00\n\n[HKEY_CURRENT_USER\\Software\\Flight]\n\"Speed\"=dword:0000002a",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use reg as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
