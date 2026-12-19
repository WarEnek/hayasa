# CUE syntax highlighting

Use **cue** as the language ID for CUE.

~~~cue
#Flight: {speed: int & >0}
glide: #Flight & {speed: 42}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cue) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cue&view=compare)

## Render CUE in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cue'

const html = renderHtml({
  content: "#Flight: {speed: int & >0}\nglide: #Flight & {speed: 42}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cue as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
