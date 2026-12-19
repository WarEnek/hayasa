# Prolog syntax highlighting

Use **prolog** as the language ID for Prolog.

~~~prolog
distance(Speed, Time, D) :-
    D is Speed * Time.
% ?- distance(6, 7, D).
~~~

[Edit this example](https://hayasa.warenek.com/#lang=prolog) · [Compare with Shiki](https://hayasa.warenek.com/#lang=prolog&view=compare)

## Render Prolog in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/prolog'

const html = renderHtml({
  content: "distance(Speed, Time, D) :-\n    D is Speed * Time.\n% ?- distance(6, 7, D).",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use prolog as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
