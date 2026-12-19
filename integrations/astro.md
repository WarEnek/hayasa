# Syntax highlighting with Astro

Render highlighted code in Astro frontmatter at build time without client-side hydration.

~~~sh
npm install @warenek/hayasa
~~~

Create **src/components/Python.astro**. The template receives only the escaped markup generated in frontmatter.

~~~astro
---
import { renderHtml } from '@warenek/hayasa/languages/python'
const { source } = Astro.props
const html = renderHtml({ content: source, theme: 'dark' })
---
<div style="background:#181927" set:html={html} />
~~~

## Use it on a page

~~~astro
---
import Python from '../components/Python.astro'
---
<Python source="print(6 * 7)" />
~~~

Inspect the generated HTML in a static build. The code and inline colors are already present with JavaScript disabled.

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
