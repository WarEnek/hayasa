# Vim Script syntax highlighting

Use **viml** as the language ID for Vim Script. Supported aliases include vim, vimscript.

~~~viml
let g:speed = 42
function! Glide()
  echo g:speed
endfunction
~~~

[Edit this example](https://hayasa.warenek.com/#lang=viml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=viml&view=compare)

## Render Vim Script in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/viml'

const html = renderHtml({
  content: "let g:speed = 42\nfunction! Glide()\n  echo g:speed\nendfunction",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vim as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
