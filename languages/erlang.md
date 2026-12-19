# Erlang syntax highlighting

Use **erlang** as the language ID for Erlang. Supported aliases include erl.

~~~erlang
-module(flight).
-export([glide/2]).
glide(X, Y) -> math:sqrt(X*X + Y*Y).
~~~

[Edit this example](https://hayasa.warenek.com/#lang=erlang) · [Compare with Shiki](https://hayasa.warenek.com/#lang=erlang&view=compare)

## Render Erlang in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/erlang'

const html = renderHtml({
  content: "-module(flight).\n-export([glide/2]).\nglide(X, Y) -> math:sqrt(X*X + Y*Y).",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use erl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
