# Ruby syntax highlighting

Use **ruby** as the language ID for Ruby. Supported aliases include rb.

~~~ruby
def distance(x, y)
  Math.hypot(x, y)
end

puts distance(3, 4)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ruby) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ruby&view=compare)

## Render Ruby in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ruby'

const html = renderHtml({
  content: "def distance(x, y)\n  Math.hypot(x, y)\nend\n\nputs distance(3, 4)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rb as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
