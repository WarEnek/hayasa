# Vue syntax highlighting

Use **vue** as the language ID for Vue.

~~~vue
<script setup>
const name = "Hayasa"
</script>

<template>
  <h1>{{ name }}</h1>
</template>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vue) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vue&view=compare)

## Render Vue in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vue'

const html = renderHtml({
  content: "<script setup>\nconst name = \"Hayasa\"\n</script>\n\n<template>\n  <h1>{{ name }}</h1>\n</template>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vue as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
