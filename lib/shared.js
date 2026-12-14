// @ts-check

const TokenTypes = /** @type {const} */ ('identifier keyword string class property entity jsxliterals sign comment break space'.split(' '))
const [
  T_IDENTIFIER, T_KEYWORD, T_STRING, T_CLASS, T_PROPERTY, T_ENTITY,
  T_JSX_LITERALS, T_SIGN, T_COMMENT, T_BREAK, T_SPACE,
] = TokenTypes.map((_, index) => index)

const SugarHigh = /** @type {const} */ ({
  TokenTypes,
  TokenMap: new Map(TokenTypes.map((type, index) => [type, index])),
})

/** @param {string} value @param {Array<[number, string]>} tokens */
function assemble(value, tokens) {
  const rows = lineBuilder(value)
  for (const [type, text] of tokens) rows.append(type, text)
  return rows.finish()
}

/**
 * @param {string} value
 * @param {(line: import('./core.js').ParsedLine) => void} [emit]
 */
function lineBuilder(value, emit) {
  let index = 0
  let cursor = 0
  /** @type {Array<import('./core.js').ParsedLine>} */
  const lines = []
  /** @type {Array<import('./core.js').ParsedToken>} */
  let tokens = []
  let text = ''

  function flush() {
    // Built-in streaming scanners preserve the source. Slice it once per
    // row instead of building a chain of intermediate strings per token.
    if (emit) {
      const lf = value.indexOf('\n', cursor)
      text = value.slice(cursor, lf < 0 ? value.length : lf - Number(value[lf - 1] === '\r'))
      cursor = lf < 0 ? value.length + 1 : lf + 1
    }
    const line = { index: index++, value: text, tokens, annotations: [] }
    if (emit) emit(line)
    else lines.push(line)
    tokens = []
    text = ''
  }

  /** @param {number} kind @param {string} part */
  function append(kind, part) {
    if (kind === T_BREAK) {
      const last = tokens[tokens.length - 1]
      if (part === '\n' && last?.value.endsWith('\r')) {
        last.value = last.value.slice(0, -1)
        text = text.slice(0, -1)
      }
      flush()
      return
    }
    const type = TokenTypes[kind]
    const first = part.indexOf('\n')
    if (first < 0) {
      tokens.push({ type, value: part })
      if (!emit) text += part
      return
    }
    let start = 0
    for (let end = first; end !== -1; end = part.indexOf('\n', start)) {
      const segment = part.slice(start, part[end - 1] === '\r' ? end - 1 : end)
      tokens.push({ type, value: segment })
      if (!emit) text += segment
      flush()
      start = end + 1
    }
    const tail = part.slice(start)
    tokens.push({ type, value: tail })
    if (!emit) text += tail
  }

  function finish() {
    if (tokens.length || index) flush()
    return { value, lines }
  }

  return { append, finish }
}

/**
 * @param {import('./core.js').ParsedLine} parsedLine
 * @param {import('./core.js').DisplayOptions['markLine']} markLine
 */
function createLine(parsedLine, markLine) {
  const line = {
    index: parsedLine.index,
    value: parsedLine.value,
    tokens: parsedLine.tokens,
    annotations: parsedLine.annotations,
    className: `sh__line${parsedLine.annotations.map(annotation => ` sh__line--${annotation}`).join('')}`,
    style: {},
    properties: {},
  }
  markLine?.(line)
  return line
}

/**
 * @param {import('./core.js').ParsedToken} parsedToken
 * @param {import('./core.js').DisplayOptions['cx']} cx
 * @param {import('./core.js').DisplayOptions['mark']} mark
 */
function createToken({ type, value }, cx, mark) {
  const extraClassName = cx?.[type]
  const token = {
    type,
    value,
    className: `sh__token--${type}${extraClassName ? ` ${extraClassName}` : ''}`,
    style: { color: `var(--sh-${type})` },
    properties: {},
  }
  mark?.(token)
  return token
}

/**
 * @param {import('./core.js').ParsedCode} parsed
 * @param {import('./core.js').DisplayOptions | undefined} options
 */
function generate(parsed, options) {
  const cx = options?.cx
  const mark = options?.mark
  const markLine = options?.markLine

  return parsed.lines.map((parsedLine) => {
    const line = createLine(parsedLine, markLine)

    return {
      type: 'element',
      tagName: 'span',
      children: parsedLine.tokens.map((parsedToken) => {
        const token = createToken(parsedToken, cx, mark)
        return {
          type: 'element',
          tokenType: token.type,
          tagName: 'span',
          children: [{ type: 'text', value: token.value }],
          properties: {
            ...spanProperties(token.properties),
            className: token.className,
            style: token.style,
          },
        }
      }),
      properties: {
        ...spanProperties(line.properties),
        className: line.className,
        style: line.style,
      },
    }
  })
}

const tokenOpen = Object.fromEntries(TokenTypes.map(type => [
  type, `<span class="sh__token--${type}" style="color:var(--sh-${type})">`,
]))

/** @param {Array<[number, string]>} tokens */
function html(tokens) {
  if (!tokens.length) return ''
  const line = '<span class="sh__line">'
  let out = line
  for (let i = 0; i < tokens.length; i++) {
    const [type, value] = tokens[i]
    if (type === T_BREAK) {
      out += '</span>\n' + line
      continue
    }
    const open = tokenOpen[TokenTypes[type]]
    const next = tokens[i + 1]
    // A separate LF token consumes one trailing CR from this token.
    let text = encode(next?.[0] === T_BREAK && next[1] === '\n' && value.endsWith('\r') ? value.slice(0, -1) : value)
    // Multiline tokens keep a span on each line, including empty segments.
    if (text.includes('\n')) text = text.replace(/\r?\n/g, '</span></span>\n' + line + open)
    out += open + text + '</span>'
  }
  return out + '</span>'
}

/**
 * Render parsed lines directly while preserving generate()'s markup and mutable display hooks.
 * @param {import('./core.js').ParsedCode} parsed
 * @param {import('./core.js').DisplayOptions | undefined} options
 */
function render(parsed, options) {
  const cx = options?.cx
  const mark = options?.mark
  const markLine = options?.markLine

  if (!cx && !mark && !markLine) {
    let out = ''
    for (let i = 0; i < parsed.lines.length; i++) {
      const line = parsed.lines[i]
      if (i) out += '\n'
      const className = `sh__line${line.annotations.map(annotation => ` sh__line--${annotation}`).join('')}`
      out += `<span class="${encode(className)}">`
      for (const { type, value } of line.tokens) {
        out += tokenOpen[type] + encode(value) + '</span>'
      }
      out += '</span>'
    }
    return out
  }

  return parsed.lines.map((parsedLine) => {
    const line = createLine(parsedLine, markLine)

    const children = parsedLine.tokens.map((parsedToken) => {
      const token = createToken(parsedToken, cx, mark)
      return `<span ${attributes({
        ...token.properties,
        className: token.className,
        style: token.style,
      })}>${encode(token.value)}</span>`
    }).join('')

    return `<span ${attributes({
      ...line.properties,
      className: line.className,
      style: line.style,
    })}>${children}</span>`
  }).join('\n')
}

/** @param {string} value */
function encode(value) {
  let out = ''
  let start = 0
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i)
    if (c > 62) continue
    const entity = c === 38 ? '&amp;' : c === 60 ? '&lt;' : c === 62 ? '&gt;'
      : c === 34 ? '&quot;' : c === 39 ? '&#039;' : null
    if (entity !== null) {
      out += value.slice(start, i) + entity
      start = i + 1
    }
  }
  return start === 0 ? value : out + value.slice(start)
}

// Hooks can copy metadata into both the AST and serialized markup.
// Only inert span attributes are supported. Style hooks remain trusted code.
const spanAttribute = /^(?:(?:data|aria)-[\w:.-]+|id|title|role|lang|dir|tabindex|hidden|translate|draggable|spellcheck)$/i

/** @param {Record<string, string | number | boolean>} properties */
function spanProperties(properties) {
  return Object.fromEntries(Object.entries(properties).filter(([name]) => spanAttribute.test(name)))
}

/** @param {{ className: string, style: Record<string, string | number> }} values */
function attributes(values) {
  const style = Object.entries(values.style || {})
    .map(([key, value]) => `${key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)}:${value}`).join(';')
  const properties = Object.entries(values)
    .filter(([key, value]) => spanAttribute.test(key) && value !== false && value != null)
    .map(([key, value]) => value === true ? key : `${key}="${encode(String(value))}"`).join(' ')
  return `class="${encode(values.className || '')}"${style ? ` style="${encode(style)}"` : ''}${properties ? ` ${properties}` : ''}`
}

export {
  assemble, lineBuilder, encode, generate, html, render, SugarHigh, TokenTypes, T_BREAK, T_CLASS, T_COMMENT, T_ENTITY, T_IDENTIFIER,
  T_JSX_LITERALS, T_KEYWORD, T_PROPERTY, T_SIGN, T_SPACE, T_STRING,
}
