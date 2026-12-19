# Terraform syntax highlighting

Use **terraform** as the language ID for Terraform. Supported aliases include tf, tfvars.

~~~terraform
variable "speed" {
  type = number
  default = 42
}
output "distance" { value = var.speed * 2 }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=terraform) · [Compare with Shiki](https://hayasa.warenek.com/#lang=terraform&view=compare)

## Render Terraform in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/terraform'

const html = renderHtml({
  content: "variable \"speed\" {\n  type = number\n  default = 42\n}\noutput \"distance\" { value = var.speed * 2 }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
