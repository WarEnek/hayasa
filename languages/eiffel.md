# Eiffel syntax highlighting

Use **eiffel** as the language ID for Eiffel.

~~~eiffel
class COUNTER
feature
  value: INTEGER
  increment do value := value + 1 end
end
~~~

[Edit this example](https://hayasa.warenek.com/#lang=eiffel)

## Render Eiffel in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/eiffel'

const html = renderHtml({
  content: "class COUNTER\nfeature\n  value: INTEGER\n  increment do value := value + 1 end\nend",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use eiffel as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
