# PlantUML syntax highlighting

Use **plantuml** as the language ID for PlantUML. Supported aliases include puml, plant-uml.

~~~plantuml
@startuml
participant App
App -> Server: Read
Server --> App: Data
@enduml
~~~

[Edit this example](https://hayasa.warenek.com/#lang=plantuml)

## Render PlantUML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/plantuml'

const html = renderHtml({
  content: "@startuml\nparticipant App\nApp -> Server: Read\nServer --> App: Data\n@enduml",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use puml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
