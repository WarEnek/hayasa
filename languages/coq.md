# Coq syntax highlighting

Use **coq** as the language ID for Coq.

~~~coq
Definition distance (s t : nat) := s * t.
Example glide : distance 6 7 = 42.
Proof. reflexivity. Qed.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=coq) · [Compare with Shiki](https://hayasa.warenek.com/#lang=coq&view=compare)

## Render Coq in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/coq'

const html = renderHtml({
  content: "Definition distance (s t : nat) := s * t.\nExample glide : distance 6 7 = 42.\nProof. reflexivity. Qed.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use coq as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
