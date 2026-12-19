# Angular TypeScript syntax highlighting

Use **angular-ts** as the language ID for Angular TypeScript.

~~~angular-ts
import { Component } from '@angular/core';
@Component({ selector: 'app-glide', template: '<b>{{speed}}</b>' })
export class Glide { speed = 42; }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=angular-ts) · [Compare with Shiki](https://hayasa.warenek.com/#lang=angular-ts&view=compare)

## Render Angular TypeScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/angular-ts'

const html = renderHtml({
  content: "import { Component } from '@angular/core';\n@Component({ selector: 'app-glide', template: '<b>{{speed}}</b>' })\nexport class Glide { speed = 42; }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use angular-ts as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
