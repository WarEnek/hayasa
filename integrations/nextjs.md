# Syntax highlighting with Next.js

Highlight code in a Next.js App Router server component without shipping a client highlighter.

~~~sh
npm install @warenek/hayasa
~~~

Create **app/example/page.tsx**. Keep this component on the server so only the rendered markup reaches the browser.

~~~tsx
import { renderHtml } from '@warenek/hayasa/languages/tsx'

export default function Page() {
  const html = renderHtml({
    content: 'const View = () => <p>Ready</p>',
    theme: 'dark'
  })
  return <article style={{background: '#181927'}}
    dangerouslySetInnerHTML={{ __html: html }} />
}
~~~

## Verify the result

Visit /example and inspect the page source. The pre element should contain colored spans and escaped JSX. A client component is only needed for interactions like editing or changing the code after hydration.

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
