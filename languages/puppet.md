# Puppet syntax highlighting

Use **puppet** as the language ID for Puppet.

~~~puppet
file { '/tmp/flight.txt':
  ensure  => file,
  content => 'Ready',
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=puppet) · [Compare with Shiki](https://hayasa.warenek.com/#lang=puppet&view=compare)

## Render Puppet in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/puppet'

const html = renderHtml({
  content: "file { '/tmp/flight.txt':\n  ensure  => file,\n  content => 'Ready',\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use puppet as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
