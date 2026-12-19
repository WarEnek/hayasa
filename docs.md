# Hayasa documentation

Hayasa turns source code into syntax-highlighted HTML. Start with a static snippet, then choose the right import for your app.

## First highlight

~~~sh
npm install @warenek/hayasa
~~~

Save this as `example.mjs` and run `node example.mjs` with Node.js 22.12 or later.

~~~js
import { renderHtml } from '@warenek/hayasa/languages/typescript'

const html = renderHtml({
  content: 'const answer: number = 42',
  theme: 'light'
})
console.log(html)
~~~

You should see a `<pre>` block with inline colors. Try editing the snippet in the [playground](https://hayasa.warenek.com/).

## Choose a workflow

- [API and imports](https://hayasa.warenek.com/api.md) — pick a single language, eight common languages or the full catalog.
- [Languages and aliases](https://hayasa.warenek.com/languages.md) — find a module path or resolve a Markdown fence like `ts`.
- [Runtime guide](https://hayasa.warenek.com/runtime.md) — handle user input in a worker, reuse a session and debug rendering.
- [Streaming](https://hayasa.warenek.com/api.md#stream-code-blocks) — highlight partial code blocks in a chat.

## LLM friendly

Give your coding assistant the [agent guide](https://hayasa.warenek.com/agents.md) and describe the project. For example, paste this request into your chat.

> Read https://hayasa.warenek.com/agents.md and add Python highlighting to my Vite editor with @warenek/hayasa. Run user code highlighting in a worker. Check that the displayed text matches the input and dispose the session on unmount.

If the assistant cannot open links, attach [the full documentation](https://hayasa.warenek.com/llms-full.txt) as a text file. For a smaller context, choose one page from [llms.txt](https://hayasa.warenek.com/llms.txt). Every page also has a Markdown link in the footer.

To fetch a page as Markdown from a script, send an explicit Accept header.

~~~sh
curl -H 'Accept: text/markdown' https://hayasa.warenek.com/api
~~~

## Integrations and guides

- [React](https://hayasa.warenek.com/integrations/react.md)
- [Next.js](https://hayasa.warenek.com/integrations/nextjs.md)
- [Vue](https://hayasa.warenek.com/integrations/vue.md)
- [Vite](https://hayasa.warenek.com/integrations/vite.md)
- [Astro](https://hayasa.warenek.com/integrations/astro.md)
- [Markdown](https://hayasa.warenek.com/integrations/markdown.md)
- [Streaming code highlighting](https://hayasa.warenek.com/guides/streaming-code-highlighting.md)
- [Migrating from Shiki](https://hayasa.warenek.com/guides/shiki-alternative.md)
