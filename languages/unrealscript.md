# UnrealScript syntax highlighting

Use **unrealscript** as the language ID for UnrealScript.

~~~unrealscript
class Beacon extends Actor;
event PostBeginPlay() { Super.PostBeginPlay(); }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=unrealscript)

## Render UnrealScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/unrealscript'

const html = renderHtml({
  content: "class Beacon extends Actor;\nevent PostBeginPlay() { Super.PostBeginPlay(); }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use unrealscript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
