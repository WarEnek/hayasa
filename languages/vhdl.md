# VHDL syntax highlighting

Use **vhdl** as the language ID for VHDL.

~~~vhdl
library ieee;
use ieee.std_logic_1164.all;
entity flight is
  port (ready : out std_logic);
end entity;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vhdl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vhdl&view=compare)

## Render VHDL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vhdl'

const html = renderHtml({
  content: "library ieee;\nuse ieee.std_logic_1164.all;\nentity flight is\n  port (ready : out std_logic);\nend entity;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vhdl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
