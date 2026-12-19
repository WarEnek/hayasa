# Rust syntax highlighting

Use **rust** as the language ID for Rust. Supported aliases include rs.

~~~rust
fn glide(from: (f64, f64), to: (f64, f64)) -> f64 {
    let dx = to.0 - from.0;
    let dy = to.1 - from.1;
    dx.hypot(dy)
}

fn main() {
    println!("{}", glide((0., 0.), (3., 4.)));
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rust) · [Compare with Shiki](https://hayasa.warenek.com/#lang=rust&view=compare)

## Render Rust in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rust'

const html = renderHtml({
  content: "fn glide(from: (f64, f64), to: (f64, f64)) -> f64 {\n    let dx = to.0 - from.0;\n    let dy = to.1 - from.1;\n    dx.hypot(dy)\n}\n\nfn main() {\n    println!(\"{}\", glide((0., 0.), (3., 4.)));\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rs as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
