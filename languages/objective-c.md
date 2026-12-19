# Objective-C syntax highlighting

Use **objective-c** as the language ID for Objective-C. Supported aliases include objc.

~~~objective-c
#import <Foundation/Foundation.h>
int main(void) {
    NSLog(@"Speed %d", 42);
    return 0;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=objective-c) · [Compare with Shiki](https://hayasa.warenek.com/#lang=objective-c&view=compare)

## Render Objective-C in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/objective-c'

const html = renderHtml({
  content: "#import <Foundation/Foundation.h>\nint main(void) {\n    NSLog(@\"Speed %d\", 42);\n    return 0;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use objc as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
