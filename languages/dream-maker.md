# Dream Maker syntax highlighting

Use **dream-maker** as the language ID for Dream Maker.

~~~dream-maker
/mob/pilot
    var/speed = 42
    verb/glide()
        world << "Ready!"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dream-maker) · [Compare with Shiki](https://hayasa.warenek.com/#lang=dream-maker&view=compare)

## Render Dream Maker in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dream-maker'

const html = renderHtml({
  content: "/mob/pilot\n    var/speed = 42\n    verb/glide()\n        world << \"Ready!\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dream-maker as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
