# Zig syntax highlighting

Use **zig** as the language ID for Zig.

~~~zig
const std = @import("std");

pub fn main() void {
    std.debug.print("Hayasa", .{});
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=zig) · [Compare with Shiki](https://hayasa.warenek.com/#lang=zig&view=compare)

## Render Zig in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/zig'

const html = renderHtml({
  content: "const std = @import(\"std\");\n\npub fn main() void {\n    std.debug.print(\"Hayasa\", .{});\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use zig as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
