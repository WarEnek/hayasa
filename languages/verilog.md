# Verilog syntax highlighting

Use **verilog** as the language ID for Verilog.

~~~verilog
module flight(input clk, output reg ready);
  always @(posedge clk) ready <= 1'b1;
endmodule
~~~

[Edit this example](https://hayasa.warenek.com/#lang=verilog) · [Compare with Shiki](https://hayasa.warenek.com/#lang=verilog&view=compare)

## Render Verilog in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/verilog'

const html = renderHtml({
  content: "module flight(input clk, output reg ready);\n  always @(posedge clk) ready <= 1'b1;\nendmodule",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use verilog as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
