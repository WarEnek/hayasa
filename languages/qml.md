# QML syntax highlighting

Use **qml** as the language ID for QML.

~~~qml
import QtQuick
Rectangle {
    width: 42; height: width
    color: "skyblue"
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=qml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=qml&view=compare)

## Render QML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/qml'

const html = renderHtml({
  content: "import QtQuick\nRectangle {\n    width: 42; height: width\n    color: \"skyblue\"\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use qml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
