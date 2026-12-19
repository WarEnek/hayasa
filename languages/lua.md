# Lua syntax highlighting

Use **lua** as the language ID for Lua.

~~~lua
local function glide(x, y)
  return math.sqrt(x*x + y*y)
end

print(glide(3, 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=lua) · [Compare with Shiki](https://hayasa.warenek.com/#lang=lua&view=compare)

## Render Lua in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/lua'

const html = renderHtml({
  content: "local function glide(x, y)\n  return math.sqrt(x*x + y*y)\nend\n\nprint(glide(3, 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use lua as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
