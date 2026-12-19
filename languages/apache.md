# Apache Conf syntax highlighting

Use **apache** as the language ID for Apache Conf.

~~~apache
<VirtualHost *:80>
  ServerName glide.example.org
  DocumentRoot /var/www/glide
</VirtualHost>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=apache) · [Compare with Shiki](https://hayasa.warenek.com/#lang=apache&view=compare)

## Render Apache Conf in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/apache'

const html = renderHtml({
  content: "<VirtualHost *:80>\n  ServerName glide.example.org\n  DocumentRoot /var/www/glide\n</VirtualHost>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use apache as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
