# 1C (Query) syntax highlighting

Use **sdbl** as the language ID for 1C (Query). Supported aliases include 1c-query.

~~~sdbl
ВЫБРАТЬ
    Рейсы.Ссылка КАК Рейс
ИЗ Справочник.Рейсы КАК Рейсы
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sdbl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=sdbl&view=compare)

## Render 1C (Query) in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sdbl'

const html = renderHtml({
  content: "ВЫБРАТЬ\n    Рейсы.Ссылка КАК Рейс\nИЗ Справочник.Рейсы КАК Рейсы",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use 1c-query as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
