# PowerShell syntax highlighting

Use **powershell** as the language ID for PowerShell. Supported aliases include ps, ps1.

~~~powershell
$speeds = 21, 42, 63
$mean = ($speeds | Measure-Object -Average).Average
Write-Output "Average speed $mean"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=powershell) · [Compare with Shiki](https://hayasa.warenek.com/#lang=powershell&view=compare)

## Render PowerShell in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/powershell'

const html = renderHtml({
  content: "$speeds = 21, 42, 63\n$mean = ($speeds | Measure-Object -Average).Average\nWrite-Output \"Average speed $mean\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ps as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
