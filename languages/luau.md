# Luau syntax highlighting

Use **luau** as the language ID for Luau.

~~~luau
local function distance(s: number, t: number): number
    return s * t
end
print(distance(6, 7))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=luau) · [Compare with Shiki](https://hayasa.warenek.com/#lang=luau&view=compare)

## Render Luau in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/luau'

const html = renderHtml({
  content: "local function distance(s: number, t: number): number\n    return s * t\nend\nprint(distance(6, 7))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use luau as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
