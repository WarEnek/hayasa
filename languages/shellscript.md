# Shell syntax highlighting

Use **shellscript** as the language ID for Shell. Supported aliases include bash, sh, shell, zsh.

~~~shellscript
#!/bin/sh

for lang in ts js python; do
  echo "Highlighting $lang"
done
~~~

[Edit this example](https://hayasa.warenek.com/#lang=shellscript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=shellscript&view=compare)

## Render Shell in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/shellscript'

const html = renderHtml({
  content: "#!/bin/sh\n\nfor lang in ts js python; do\n  echo \"Highlighting $lang\"\ndone",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bash as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
