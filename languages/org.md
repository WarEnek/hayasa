# Org Mode syntax highlighting

Use **org** as the language ID for Org Mode.

~~~org
* Project
** Tasks
- Review the launch plan
~~~

[Edit this example](https://hayasa.warenek.com/#lang=org) · [Compare with Shiki](https://hayasa.warenek.com/#lang=org&view=compare)

## Render Org Mode in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/org'

const html = renderHtml({
  content: "* Project\n** Tasks\n- Review the launch plan",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use org as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
