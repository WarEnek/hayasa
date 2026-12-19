# Splunk Query Language syntax highlighting

Use **splunk** as the language ID for Splunk Query Language. Supported aliases include spl.

~~~splunk
index=flights speed>42
| stats avg(speed) by pilot
| sort - avg(speed)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=splunk) · [Compare with Shiki](https://hayasa.warenek.com/#lang=splunk&view=compare)

## Render Splunk Query Language in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/splunk'

const html = renderHtml({
  content: "index=flights speed>42\n| stats avg(speed) by pilot\n| sort - avg(speed)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use spl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
