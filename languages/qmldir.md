# QML Directory syntax highlighting

Use **qmldir** as the language ID for QML Directory.

~~~qmldir
module Flight.Controls
Glide 1.0 Glide.qml
Speed 1.0 Speed.qml
~~~

[Edit this example](https://hayasa.warenek.com/#lang=qmldir) · [Compare with Shiki](https://hayasa.warenek.com/#lang=qmldir&view=compare)

## Render QML Directory in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/qmldir'

const html = renderHtml({
  content: "module Flight.Controls\nGlide 1.0 Glide.qml\nSpeed 1.0 Speed.qml",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use qmldir as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
