# Fluent syntax highlighting

Use **fluent** as the language ID for Fluent. Supported aliases include ftl.

~~~fluent
flight-title = Ready to glide
flight-speed = Speed: { $speed } km/h
~~~

[Edit this example](https://hayasa.warenek.com/#lang=fluent) · [Compare with Shiki](https://hayasa.warenek.com/#lang=fluent&view=compare)

## Render Fluent in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/fluent'

const html = renderHtml({
  content: "flight-title = Ready to glide\nflight-speed = Speed: { $speed } km/h",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ftl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
