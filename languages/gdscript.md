# GDScript syntax highlighting

Use **gdscript** as the language ID for GDScript. Supported aliases include gd.

~~~gdscript
extends Node2D
@export var speed := 42.0
func _process(delta):
    position.x += delta * speed
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gdscript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gdscript&view=compare)

## Render GDScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gdscript'

const html = renderHtml({
  content: "extends Node2D\n@export var speed := 42.0\nfunc _process(delta):\n    position.x += delta * speed",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gd as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
