# Svelte syntax highlighting

Use **svelte** as the language ID for Svelte.

~~~svelte
<script>
  let name = "Hayasa"
</script>

<h1>Hello, {name}!</h1>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=svelte) · [Compare with Shiki](https://hayasa.warenek.com/#lang=svelte&view=compare)

## Render Svelte in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/svelte'

const html = renderHtml({
  content: "<script>\n  let name = \"Hayasa\"\n</script>\n\n<h1>Hello, {name}!</h1>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use svelte as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
