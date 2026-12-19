# Systemd Units syntax highlighting

Use **systemd** as the language ID for Systemd Units.

~~~systemd
[Unit]
Description=Flight log
[Service]
Type=oneshot
ExecStart=/usr/bin/echo Glide
~~~

[Edit this example](https://hayasa.warenek.com/#lang=systemd) · [Compare with Shiki](https://hayasa.warenek.com/#lang=systemd&view=compare)

## Render Systemd Units in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/systemd'

const html = renderHtml({
  content: "[Unit]\nDescription=Flight log\n[Service]\nType=oneshot\nExecStart=/usr/bin/echo Glide",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use systemd as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
