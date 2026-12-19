# Git Rebase Message syntax highlighting

Use **git-rebase** as the language ID for Git Rebase Message.

~~~git-rebase
pick abc1234 Add flight log
squash def5678 Format distances
~~~

[Edit this example](https://hayasa.warenek.com/#lang=git-rebase) · [Compare with Shiki](https://hayasa.warenek.com/#lang=git-rebase&view=compare)

## Render Git Rebase Message in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/git-rebase'

const html = renderHtml({
  content: "pick abc1234 Add flight log\nsquash def5678 Format distances",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use git-rebase as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
