// The main chunk handles JavaScript and TypeScript synchronously.
// Fetch the remaining languages when first requested.
import { renderHtml as javascript } from '@warenek/hayasa/languages/javascript'
import { renderHtml as typescript } from '@warenek/hayasa/languages/typescript'

export async function renderHtml(input) {
  if (input.language === 'javascript') return javascript(input)
  if (input.language === 'typescript') return typescript(input)
  const other = await import('./other-languages.mjs')
  return other.renderHtml(input)
}
