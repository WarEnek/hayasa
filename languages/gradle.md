# Gradle syntax highlighting

Use **gradle** as the language ID for Gradle.

~~~gradle
plugins { id 'java' }
repositories { mavenCentral() }
dependencies { implementation 'org.example:demo:1.0' }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gradle)

## Render Gradle in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gradle'

const html = renderHtml({
  content: "plugins { id 'java' }\nrepositories { mavenCentral() }\ndependencies { implementation 'org.example:demo:1.0' }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gradle as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
