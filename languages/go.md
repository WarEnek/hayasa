# Go syntax highlighting

Use **go** as the language ID for Go.

~~~go
package main

import "fmt"

func main() {
    fmt.Println("Ready for takeoff!")
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=go) · [Compare with Shiki](https://hayasa.warenek.com/#lang=go&view=compare)

## Render Go in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/go'

const html = renderHtml({
  content: "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Ready for takeoff!\")\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use go as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
