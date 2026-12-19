# Syntax highlighting with Vue

Bind a computed highlight to a Vue 3 component with the Composition API.

~~~sh
npm install @warenek/hayasa
~~~

Create **FlightCode.vue**. The computed value changes when the source prop changes.

~~~vue
<script setup>
import { computed } from 'vue'
import { renderHtml } from '@warenek/hayasa/languages/javascript'

const props = defineProps({ source: String })
const html = computed(() => renderHtml({
  content: props.source ?? '', theme: 'dark'
}))
</script>

<template>
  <div style="background:#181927" v-html="html"></div>
</template>
~~~

## Verify reactivity

Mount the component with a short snippet. Change the source prop and check that the rendered text changes too. Bind only the escaped renderer output to v-html.

~~~vue
<FlightCode source="const speed = 42" />
~~~

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
