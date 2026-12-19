# Syntax highlighting with React

Render a highlighted code block in a React component and avoid repeating work on unrelated updates.

~~~sh
npm install @warenek/hayasa
~~~

Save this component as **CodeBlock.jsx**. It accepts a string of TypeScript and memoizes the highlighted output.

~~~jsx
import { useMemo } from 'react'
import { renderHtml } from '@warenek/hayasa/languages/typescript'

export function CodeBlock({ source }) {
  const html = useMemo(() => renderHtml({
    content: source, theme: 'dark'
  }), [source])
  return <div style={{background: '#181927'}}
    dangerouslySetInnerHTML={{ __html: html }} />
}
~~~

## Use the component

~~~jsx
<CodeBlock source="const speed: number = 42" />
~~~

Pass only the HTML returned by Hayasa to React. The block already contains a pre and code element. For live user input, move tokenization to a worker and cancel stale updates on unmount.

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
