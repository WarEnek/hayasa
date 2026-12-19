# Fortran (Fixed Form) syntax highlighting

Use **fortran-fixed-form** as the language ID for Fortran (Fixed Form). Supported aliases include f, for, f77.

~~~fortran-fixed-form
      PROGRAM GLIDE
      INTEGER SPEED
      SPEED = 42
      PRINT *, SPEED
      END
~~~

[Edit this example](https://hayasa.warenek.com/#lang=fortran-fixed-form) · [Compare with Shiki](https://hayasa.warenek.com/#lang=fortran-fixed-form&view=compare)

## Render Fortran (Fixed Form) in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/fortran-fixed-form'

const html = renderHtml({
  content: "      PROGRAM GLIDE\n      INTEGER SPEED\n      SPEED = 42\n      PRINT *, SPEED\n      END",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use f as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
