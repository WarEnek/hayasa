# ROS Interface syntax highlighting

Use **rosmsg** as the language ID for ROS Interface.

~~~rosmsg
# Telemetry
string pilot
float32 speed
float32 altitude
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rosmsg) · [Compare with Shiki](https://hayasa.warenek.com/#lang=rosmsg&view=compare)

## Render ROS Interface in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rosmsg'

const html = renderHtml({
  content: "# Telemetry\nstring pilot\nfloat32 speed\nfloat32 altitude",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rosmsg as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
