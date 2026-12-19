# Gnuplot syntax highlighting

Use **gnuplot** as the language ID for Gnuplot.

~~~gnuplot
set title "Glide path"
set xlabel "Distance"
plot 42 - x**2 title "Altitude"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gnuplot) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gnuplot&view=compare)

## Render Gnuplot in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gnuplot'

const html = renderHtml({
  content: "set title \"Glide path\"\nset xlabel \"Distance\"\nplot 42 - x**2 title \"Altitude\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gnuplot as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
