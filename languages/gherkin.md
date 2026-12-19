# Gherkin syntax highlighting

Use **gherkin** as the language ID for Gherkin.

~~~gherkin
Feature: Flight log
  Scenario: Record a glide
    Given a new flight
    When I fly 42 meters
    Then the log shows 42 meters
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gherkin) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gherkin&view=compare)

## Render Gherkin in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gherkin'

const html = renderHtml({
  content: "Feature: Flight log\n  Scenario: Record a glide\n    Given a new flight\n    When I fly 42 meters\n    Then the log shows 42 meters",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gherkin as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
