# Solidity syntax highlighting

Use **solidity** as the language ID for Solidity.

~~~solidity
pragma solidity ^0.8.20;
contract Flight {
    uint public constant speed = 42;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=solidity) · [Compare with Shiki](https://hayasa.warenek.com/#lang=solidity&view=compare)

## Render Solidity in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/solidity'

const html = renderHtml({
  content: "pragma solidity ^0.8.20;\ncontract Flight {\n    uint public constant speed = 42;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use solidity as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
