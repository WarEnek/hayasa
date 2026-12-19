# SystemVerilog syntax highlighting

Use **system-verilog** as the language ID for SystemVerilog.

~~~system-verilog
module flight(input logic clk, output logic ready);
  always_ff @(posedge clk) ready <= 1'b1;
endmodule
~~~

[Edit this example](https://hayasa.warenek.com/#lang=system-verilog) · [Compare with Shiki](https://hayasa.warenek.com/#lang=system-verilog&view=compare)

## Render SystemVerilog in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/system-verilog'

const html = renderHtml({
  content: "module flight(input logic clk, output logic ready);\n  always_ff @(posedge clk) ready <= 1'b1;\nendmodule",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use system-verilog as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
