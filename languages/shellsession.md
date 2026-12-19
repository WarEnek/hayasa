# Shell Session syntax highlighting

Use **shellsession** as the language ID for Shell Session. Supported aliases include console.

~~~shellsession
$ printf '%s' Glide
Glide
$ echo $((6 * 7))
42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=shellsession) · [Compare with Shiki](https://hayasa.warenek.com/#lang=shellsession&view=compare)

## Render Shell Session in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/shellsession'

const html = renderHtml({
  content: "$ printf '%s' Glide\nGlide\n$ echo $((6 * 7))\n42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use console as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
