# Nextflow Groovy syntax highlighting

Use **nextflow-groovy** as the language ID for Nextflow Groovy.

~~~nextflow-groovy
params.speed = 42
workflow {
    Channel.of(params.speed).view()
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nextflow-groovy) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nextflow-groovy&view=compare)

## Render Nextflow Groovy in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nextflow-groovy'

const html = renderHtml({
  content: "params.speed = 42\nworkflow {\n    Channel.of(params.speed).view()\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nextflow-groovy as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
