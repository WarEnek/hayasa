# Git Commit Message syntax highlighting

Use **git-commit** as the language ID for Git Commit Message.

~~~git-commit
Add flight distance to the log

Show distance in meters.
# Changes to be committed:
~~~

[Edit this example](https://hayasa.warenek.com/#lang=git-commit) · [Compare with Shiki](https://hayasa.warenek.com/#lang=git-commit&view=compare)

## Render Git Commit Message in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/git-commit'

const html = renderHtml({
  content: "Add flight distance to the log\n\nShow distance in meters.\n# Changes to be committed:",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use git-commit as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
