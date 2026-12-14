import { renderHtml as css } from '@warenek/hayasa/languages/css'
import { renderHtml as html } from '@warenek/hayasa/languages/html'
import { renderHtml as json } from '@warenek/hayasa/languages/json'
import { renderHtml as python } from '@warenek/hayasa/languages/python'
import { renderHtml as rust } from '@warenek/hayasa/languages/rust'
import { renderHtml as sql } from '@warenek/hayasa/languages/sql'

const renderers = { css, html, json, python, rust, sql }

export function renderHtml(input) {
  if (!Object.hasOwn(renderers, input.language)) throw new RangeError('Unsupported language')
  return renderers[input.language](input)
}
