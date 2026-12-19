# Emacs Lisp syntax highlighting

Use **emacs-lisp** as the language ID for Emacs Lisp. Supported aliases include elisp.

~~~emacs-lisp
(defun glide (x y)
  (sqrt (+ (* x x) (* y y))))
(message "%s" (glide 3 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=emacs-lisp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=emacs-lisp&view=compare)

## Render Emacs Lisp in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/emacs-lisp'

const html = renderHtml({
  content: "(defun glide (x y)\n  (sqrt (+ (* x x) (* y y))))\n(message \"%s\" (glide 3 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use elisp as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
