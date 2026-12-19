# Objective-C++ syntax highlighting

Use **objective-cpp** as the language ID for Objective-C++.

~~~objective-cpp
#import <Foundation/Foundation.h>
#include <cmath>
int main() {
    NSLog(@"Distance %f", std::hypot(3, 4));
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=objective-cpp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=objective-cpp&view=compare)

## Render Objective-C++ in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/objective-cpp'

const html = renderHtml({
  content: "#import <Foundation/Foundation.h>\n#include <cmath>\nint main() {\n    NSLog(@\"Distance %f\", std::hypot(3, 4));\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use objective-cpp as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
