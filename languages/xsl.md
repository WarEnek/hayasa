# XSL syntax highlighting

Use **xsl** as the language ID for XSL.

~~~xsl
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:template match="flight">
    <b><xsl:value-of select="@speed"/></b>
  </xsl:template>
</xsl:stylesheet>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=xsl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=xsl&view=compare)

## Render XSL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/xsl'

const html = renderHtml({
  content: "<xsl:stylesheet version=\"1.0\" xmlns:xsl=\"http://www.w3.org/1999/XSL/Transform\">\n  <xsl:template match=\"flight\">\n    <b><xsl:value-of select=\"@speed\"/></b>\n  </xsl:template>\n</xsl:stylesheet>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use xsl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
