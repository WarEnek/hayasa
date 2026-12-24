# Syntax highlighting with Markdown

Highlight fenced code blocks in Marked and resolve language aliases from the fence info string.

~~~sh
npm install @warenek/hayasa
~~~

Install Marked alongside Hayasa. This example uses the Marked 18 renderer interface.

~~~sh
npm install marked@18
~~~

## Register a code renderer

~~~js
import { Marked } from 'marked'
import { codeLanguage } from '@warenek/hayasa/catalog'
import { renderHtml } from '@warenek/hayasa/html'

const md = new Marked({
  renderer: {
    code({ text, lang }) {
      const language = codeLanguage(lang?.split(/\s+/)[0] || '') || 'text'
      return renderHtml({ content: text, language, theme: 'dark' })
    }
  }
})
console.log(md.parse('~~~ts\nconst speed: number = 42\n~~~'))
~~~

The ts fence resolves to typescript. Unknown languages use plain text. Hayasa escapes the code block only. Sanitize the complete rendered document before inserting untrusted Markdown into a page.

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
