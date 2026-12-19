# Nginx syntax highlighting

Use **nginx** as the language ID for Nginx.

~~~nginx
server {
    listen 80;
    server_name example.org;
    location / { return 200 "Ready"; }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nginx) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nginx&view=compare)

## Render Nginx in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nginx'

const html = renderHtml({
  content: "server {\n    listen 80;\n    server_name example.org;\n    location / { return 200 \"Ready\"; }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nginx as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
