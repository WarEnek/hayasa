# Syntax highlighting with Vite

Render an HTML example in a vanilla Vite app with a language-specific import.

~~~sh
npm install @warenek/hayasa
~~~

In **index.html**, provide an empty container and load the entry module.

~~~html
<div id="sample" style="background:#181927"></div>
<script type="module" src="/src/main.js"></script>
~~~

## Render from the entry module

In **src/main.js**, use the SQL entry point. The full catalog stays out of this import.

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sql'

document.querySelector('#sample').innerHTML = renderHtml({
  content: 'SELECT speed FROM flights LIMIT 5',
  theme: 'dark'
})
~~~

Run your Vite dev server. Check the rendered SQL and use the worker session in the API guide before extending this into a user-editable playground.

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
