# SSH Config syntax highlighting

Use **ssh-config** as the language ID for SSH Config.

~~~ssh-config
Host glide
    HostName flight.example.org
    User pilot
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ssh-config) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ssh-config&view=compare)

## Render SSH Config in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ssh-config'

const html = renderHtml({
  content: "Host glide\n    HostName flight.example.org\n    User pilot",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ssh-config as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
