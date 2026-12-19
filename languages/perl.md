# Perl syntax highlighting

Use **perl** as the language ID for Perl.

~~~perl
use strict;
use warnings;
my $speed = 42;
print "Speed $speed";
~~~

[Edit this example](https://hayasa.warenek.com/#lang=perl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=perl&view=compare)

## Render Perl in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/perl'

const html = renderHtml({
  content: "use strict;\nuse warnings;\nmy $speed = 42;\nprint \"Speed $speed\";",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use perl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
