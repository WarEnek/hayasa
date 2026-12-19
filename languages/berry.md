# Berry syntax highlighting

Use **berry** as the language ID for Berry. Supported aliases include be.

~~~berry
def glide(x, y)
  return x * x + y * y
end
print(glide(3, 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=berry) · [Compare with Shiki](https://hayasa.warenek.com/#lang=berry&view=compare)

## Render Berry in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/berry'

const html = renderHtml({
  content: "def glide(x, y)\n  return x * x + y * y\nend\nprint(glide(3, 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use be as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
