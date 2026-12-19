# Makefile syntax highlighting

Use **make** as the language ID for Makefile. Supported aliases include makefile.

~~~make
CC = cc
flight: flight.c
	$(CC) -o $@ $<
~~~

[Edit this example](https://hayasa.warenek.com/#lang=make) · [Compare with Shiki](https://hayasa.warenek.com/#lang=make&view=compare)

## Render Makefile in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/make'

const html = renderHtml({
  content: "CC = cc\nflight: flight.c\n\t$(CC) -o $@ $<",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use makefile as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
