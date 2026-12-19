# HashiCorp HCL syntax highlighting

Use **hcl** as the language ID for HashiCorp HCL.

~~~hcl
variable "speed" {
  type = number
  default = 42
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hcl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hcl&view=compare)

## Render HashiCorp HCL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hcl'

const html = renderHtml({
  content: "variable \"speed\" {\n  type = number\n  default = 42\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hcl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
