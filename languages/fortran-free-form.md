# Fortran (Free Form) syntax highlighting

Use **fortran-free-form** as the language ID for Fortran (Free Form). Supported aliases include f90, f95, f03, f08, f18.

~~~fortran-free-form
program glide
  implicit none
  real :: speed = 42.0
  print *, speed
end program glide
~~~

[Edit this example](https://hayasa.warenek.com/#lang=fortran-free-form) · [Compare with Shiki](https://hayasa.warenek.com/#lang=fortran-free-form&view=compare)

## Render Fortran (Free Form) in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/fortran-free-form'

const html = renderHtml({
  content: "program glide\n  implicit none\n  real :: speed = 42.0\n  print *, speed\nend program glide",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use f90 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
