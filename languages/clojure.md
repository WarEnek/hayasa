# Clojure syntax highlighting

Use **clojure** as the language ID for Clojure. Supported aliases include clj.

~~~clojure
(defn distance [x y]
  (Math/sqrt (+ (* x x) (* y y))))
(println (distance 3 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=clojure) · [Compare with Shiki](https://hayasa.warenek.com/#lang=clojure&view=compare)

## Render Clojure in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/clojure'

const html = renderHtml({
  content: "(defn distance [x y]\n  (Math/sqrt (+ (* x x) (* y y))))\n(println (distance 3 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use clj as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
