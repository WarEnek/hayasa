# Common Lisp syntax highlighting

Use **common-lisp** as the language ID for Common Lisp. Supported aliases include lisp.

~~~common-lisp
(defun glide (x y)
  (sqrt (+ (* x x) (* y y))))
(print (glide 3 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=common-lisp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=common-lisp&view=compare)

## Render Common Lisp in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/common-lisp'

const html = renderHtml({
  content: "(defun glide (x y)\n  (sqrt (+ (* x x) (* y y))))\n(print (glide 3 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use lisp as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
