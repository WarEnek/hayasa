# Nextflow syntax highlighting

Use **nextflow** as the language ID for Nextflow. Supported aliases include nf.

~~~nextflow
process flight {
  output:
  stdout
  script:
  "echo Glide"
}
workflow { flight() }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nextflow) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nextflow&view=compare)

## Render Nextflow in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nextflow'

const html = renderHtml({
  content: "process flight {\n  output:\n  stdout\n  script:\n  \"echo Glide\"\n}\nworkflow { flight() }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
