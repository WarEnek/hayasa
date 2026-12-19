# Elixir syntax highlighting

Use **elixir** as the language ID for Elixir.

~~~elixir
defmodule Flight do
  def glide(x, y), do: :math.sqrt(x*x + y*y)
end
IO.inspect(Flight.glide(3, 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=elixir) · [Compare with Shiki](https://hayasa.warenek.com/#lang=elixir&view=compare)

## Render Elixir in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/elixir'

const html = renderHtml({
  content: "defmodule Flight do\n  def glide(x, y), do: :math.sqrt(x*x + y*y)\nend\nIO.inspect(Flight.glide(3, 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use elixir as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
