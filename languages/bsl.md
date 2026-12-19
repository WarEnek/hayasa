# 1C (Enterprise) syntax highlighting

Use **bsl** as the language ID for 1C (Enterprise). Supported aliases include 1c.

~~~bsl
Функция Скорость(Путь, Время) Экспорт
    Возврат Путь / Время;
КонецФункции
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bsl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=bsl&view=compare)

## Render 1C (Enterprise) in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bsl'

const html = renderHtml({
  content: "Функция Скорость(Путь, Время) Экспорт\n    Возврат Путь / Время;\nКонецФункции",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use 1c as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
