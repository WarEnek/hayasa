# GraphQL syntax highlighting

Use **graphql** as the language ID for GraphQL. Supported aliases include gql.

~~~graphql
query Flight($id: ID!) {
  flight(id: $id) {
    distance
    speed
  }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=graphql) · [Compare with Shiki](https://hayasa.warenek.com/#lang=graphql&view=compare)

## Render GraphQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/graphql'

const html = renderHtml({
  content: "query Flight($id: ID!) {\n  flight(id: $id) {\n    distance\n    speed\n  }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
