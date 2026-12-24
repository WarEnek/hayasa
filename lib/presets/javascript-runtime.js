// @ts-check

import {
  lineBuilder, T_BREAK, T_CLASS as T_CLS_NUMBER, T_COMMENT, T_ENTITY, T_IDENTIFIER,
  T_JSX_LITERALS, T_KEYWORD, T_PROPERTY, T_SIGN, T_SPACE, T_STRING,
} from '../shared.js'

// Direct language imports have fixed options. The package build replaces
// this constant only in the private scanner for those imports.
const customizable = true
const JSXBrackets = new Set('<>{}[]')
const Keywords_Js = new Set([
  'for', 'do', 'while', 'if', 'else', 'return', 'function', 'var', 'let', 'const',
  'true', 'false', 'undefined', 'this', 'new', 'delete', 'typeof', 'in', 'instanceof',
  'void', 'break', 'continue', 'switch', 'case', 'default', 'throw', 'try', 'catch',
  'finally', 'debugger', 'with', 'yield', 'async', 'await', 'class', 'extends', 'super',
  'import', 'export', 'from', 'static',
])

const Keywords_Ts = new Set([
  ...Keywords_Js,
  'type', 'interface', 'enum', 'implements', 'readonly', 'abstract', 'declare',
  'namespace', 'module', 'private', 'protected', 'public', 'override', 'keyof', 'infer',
  'is', 'asserts', 'satisfies', 'as', 'unknown', 'never', 'any', 'number', 'string',
  'boolean', 'bigint', 'symbol', 'object',
])

const Signs = new Set('+-*/%=!&|^~?:.,;\'"()#@\\<>{}[]')

const DefaultOptions = {
  keywords: Keywords_Js,
  onCommentStart: isCommentStart_Js,
  onCommentEnd: isCommentEnd_Js,
  jsx: true,
  regex: true,
  templateStrings: true,
}

/**
 * Apply caller overrides to the JavaScript-compatible defaults.
 * @param {HighlightOptions | undefined} options
 * @returns {HighlightOptions}
 */
function resolveHighlightOptions(options) {
  return {
    ...DefaultOptions,
    ...options,
  }
}

/**
 * Fast, heuristic TS detection. It intentionally prefers speed over full parsing.
 * @param {string} code
 * @returns {boolean}
 */
export function isLikelyTypeScript(code) {

  // TS-only declarations and operators.
  if (/\binterface\s+[A-Za-z_$][\w$]*/.test(code)) return true
  if (/\btype\s+[A-Za-z_$][\w$]*\s*=/.test(code)) return true
  if (/\benum\s+[A-Za-z_$][\w$]*/.test(code)) return true
  if (/\b(?:implements|readonly|declare|namespace|satisfies|infer|keyof|asserts)\b/.test(code)) return true

  // Common TS annotations/signatures.
  let tsScore = 0
  if (/:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?(?=\s*[,)=;{])/m.test(code)) tsScore += 1
  if (/\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*:\s*/.test(code)) tsScore += 1
  if (/\)\s*:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?\s*(?:=>|\{)/.test(code)) tsScore += 1

  return tsScore >= 2
}

/** Find the end of a balanced type argument list, including quoted literal types. */
function typeArgumentEnd(code, startIndex, unmatched, progress) {
  if (unmatched.has(startIndex)) return -1
  // A later '>' can change JSX into a type list. Continue balancing at
  // the old EOF, but repaint from the opener when the decision changes.
  let openings = [], braces = 0, quote = '', i = startIndex
  if (customizable && progress) {
    const prior = progress.generic
    if (prior && prior.startIndex === startIndex && code.startsWith(prior.code)) {
      ;({ openings, braces, quote, i } = prior)
      progress.generic = undefined
    }
  }
  for (; i < code.length; i++) {
    const ch = code[i]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = ''
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === '{' || ch === '(') {
      braces++
    } else if (ch === '}' || ch === ')') {
      // An unopened `)` or `}` ends the expression, as in `if (a < b) f(`>`)`.
      if (!braces) break
      braces--
    } else if (ch === ';' && !braces) {
      break
    } else if (ch === '<') {
      openings.push(i)
    } else if (ch === '>' && code[i - 1] !== '=') {
      openings.pop()
      if (openings.length === 0) return i + 1
    }
  }
  // Appending a closing angle can change every token since the opener.
  if (customizable && progress) {
    progress.until = Math.max(progress.until, i + 1)
    if (i >= code.length) progress.generic = { code, startIndex, i, openings, braces, quote }
  }
  // Each still-open `<` would hit the same boundary or an earlier one.
  for (const index of openings) unmatched.add(index)
  return -1
}

/** Detect `<T, U = ...>(...) => ...` without entering JSX mode. */
function isTypeParameterListStart(code, end, progress) {
  let i = end
  while (isSpace(code, i)) i++
  // Inspect only the text the arrow decision actually depends on.
  if (customizable && progress) progress.until = Math.max(progress.until, i + 1)
  if (code[i] !== '(') return false
  // The arrow must follow the parameters' own `)`, not one later in the code.
  for (let depth = 0, limit = Math.min(code.length, end + 320); i < limit; i++) {
    if (code[i] === '(') depth++
    else if (code[i] === ')' && !--depth) {
      const arrow = /^\s*(?::[\s\S]{0,120}?)?=>/.exec(code.slice(i + 1, i + 200))
      if (customizable && progress) progress.until = Math.max(progress.until, i + (arrow ? 1 + arrow[0].length : 200))
      return !!arrow
    }
  }
  if (customizable && progress) progress.until = Math.max(progress.until, end + 320)
  return false
}

/**
 *
 * 0  - identifier
 * 1  - keyword
 * 2  - string
 * 3  - Class, number and null
 * 4  - property
 * 5  - entity
 * 6  - jsx literals
 * 7  - sign
 * 8  - comment
 * 9  - break
 * 10 - space
 *
 */
/** Whether `str[i]` matches RegExp `\s`, with an ASCII fast path. */
function isSpace(str, i) {
  const c = str.charCodeAt(i)
  return c < 128 ? c === 32 || c >= 9 && c <= 13 : /\s/.test(str[i])
}

/** Whether a non-empty string is all `\s`, optionally excluding line breaks. */
function isSpaces(str, breaks) {
  return breaks ? /^\s+$/.test(str) : /^[^\S\r\n]+$/.test(str)
}

// Called with one UTF-16 code unit or an absent neighbor.
function isWord(chr) {
  if (!chr) return false
  const c = chr.charCodeAt(0)
  return c >= 128 || c >= 97 && c <= 122 || c >= 65 && c <= 90 ||
    c >= 48 && c <= 57 || c === 95 || c === 36
}

function isSigns(value) {
  for (let i = 0; i < value.length; i++) {
    if (!Signs.has(value[i])) return false
  }
  return true
}

function isCls(str) {
  return /^[0-9A-Z\p{Lu}]/u.test(str) || str === 'null'
}

function isAlpha(chr) {
  if (!chr || chr.length !== 1) return false
  const c = chr.charCodeAt(0)
  return c >= 65 && c <= 90 || c >= 97 && c <= 122
}

function isIdentifierChar(chr) {
  if (!chr || chr.length !== 1) return false
  const c = chr.charCodeAt(0)
  return c >= 128 || c >= 65 && c <= 90 || c >= 97 && c <= 122 || c === 36 || c === 95
}

function isIdentifier(str) {
  return !!str && /^[$A-Za-z_\x80-\uffff][\w$\x80-\uffff]*$/.test(str)
}

function isStrTemplateChr(chr) {
  return chr === '`'
}

function isSingleQuotes(chr) {
  return chr === '"' || chr === "'"
}

function isStringQuotation(chr) {
  return isSingleQuotes(chr) || isStrTemplateChr(chr)
}

/** @returns {0|1|2}  */
function isCommentStart_Js(curr, next) {
  if (curr !== '/') return 0
  return next === '*' ? 2 : next === '/' ? 1 : 0
}

/** @returns {0|1|2}  */
function isCommentEnd_Js(prev, curr) {
  return prev === '*' && curr === '/'
    ? 2
    : curr === '\n' ? 1 : 0
}

function isPropertyKey(code, quoteEnd, sign) {
  let i = quoteEnd + 1
  while (i < code.length && isSpace(code, i)) i++
  return code[i] === sign
}

/**
 * @param {string} code
 * @param {HighlightOptions | undefined} options
 * @return {Array<[number, string]>}
 */
function tokenize(code, options) {
  return scan(code, options)
}

/**
 * @param {string} code
 * @param {HighlightOptions} options
 * @param {(line: import('../core.js').ParsedLine) => void} [emit]
 * @param {import('./javascript-runtime.js').ScriptProgress} [progress]
 */
export function parseScript(code, options, emit, progress) {
  const rows = lineBuilder(customizable && progress ? code.slice(progress.start) : code, customizable && options.annotateLine ? undefined : emit)
  // Quoted keys need retroactive classification. Preserve the pair buffer
  // in that case and emit ordinary JavaScript and TypeScript directly.
  if (customizable && options.keys) {
    for (const [type, value] of tokenize(code, options)) rows.append(type, value)
  } else {
    scan(code, options, rows.append, progress)
  }
  const parsed = rows.finish()
  if (customizable && options.annotateLine) {
    for (const line of parsed.lines) options.annotateLine(line)
    if (emit) for (const line of parsed.lines) emit(line)
  }
  return parsed
}

/**
 * @param {string} code
 * @param {HighlightOptions | undefined} options
 * @param {(type: number, text: string) => void} [emit]
 */
function scan(code, options, emit, progress) {
  const mergedOptions = customizable ? resolveHighlightOptions(options) : DefaultOptions
  const hasCustomKeywords = customizable && mergedOptions.keywords !== DefaultOptions.keywords
  let isTs = customizable ? mergedOptions.typescript : options?.typescript
  // The TypeScript heuristic scans the whole input, so run it only once a TS-only keyword appears.
  const tsKeywords = () => (isTs ??= isLikelyTypeScript(code)) ? Keywords_Ts : Keywords_Js
  /** @type {Set<string> | undefined} */
  let keywordSet = hasCustomKeywords ? mergedOptions.keywords : isTs == null ? undefined : tsKeywords()
  /** @param {string} word */
  const hasKeyword = (word) => keywordSet ? keywordSet.has(word)
    : Keywords_Js.has(word) || Keywords_Ts.has(word) && (keywordSet = tsKeywords()).has(word)

  const {
    onCommentStart,
    onCommentEnd,
  } = mergedOptions

  const resolvedTypeKeywords =
    customizable && mergedOptions.typeKeywords instanceof Set ? mergedOptions.typeKeywords : null
  // Type argument recursion disables JSX even in a fixed preset.
  const supportsJsx = (customizable ? mergedOptions : options)?.jsx !== false
  const supportsRegex = !customizable || mergedOptions.regex !== false
  const supportsTemplateStrings = !customizable || mergedOptions.templateStrings !== false
  const normalizeKeyword = customizable && mergedOptions.caseInsensitive
    ? (token) => token.toLowerCase()
    : (token) => token
  const isTemplateQuote = (chr) => supportsTemplateStrings && isStrTemplateChr(chr)

  let current = ''
  let previousText
  let type = -1
  let last = ''
  let previousType = -1
  let beforeLast = ''
  /** @type {Array<[number, string]>} */
  const tokens = []

  /**
   * TS generics (`Map<string>`) and JSX (`<div>`) share the same `<Name â€¦>` lexical shape.
   * Recognized type argument lists are consumed in JavaScript mode before the JSX tag lexer.
   * __jsxEnter gates that mode; nested elements and fragments restore their parent's
   * tag and expression state when they close.
   * @type {boolean}
   */
  let __jsxEnter = false
  /** @type {0 | 1 | 2} 0 = none; 1 = inside `<open`; 2 = inside `</close` */
  let __jsxTag = 0
  let __jsxExprDepth = 0
  let __jsxTagExpr = 0

  // Each nested element or fragment saves its parent's tag and expression state.
  /** @type {Array<[0 | 1 | 2, number, number]>} */
  const jsxContexts = []
  const unmatchedTypeArguments = new Set()
  /** @param {0 | 1} tag */
  const openJsx = (tag) => {
    jsxContexts.push([__jsxTag, __jsxExprDepth, __jsxTagExpr])
    __jsxTag = tag
    __jsxExprDepth = __jsxTagExpr = 0
    __jsxEnter = true
  }
  const closeJsx = () => {
    [__jsxTag, __jsxExprDepth, __jsxTagExpr] = jsxContexts.pop() || [0, 0, 0]
    __jsxEnter = jsxContexts.length > 0
  }

  const __jsxChild = () => __jsxEnter && !__jsxExprDepth && !__jsxTag
  // < __content__ >
  const inJsxTag = () => __jsxTag
  // {'__content__'}
  const inJsxLiterals = () => __jsxChild() && jsxContexts.length

  /** @type {string | null} */
  let __strQuote = null
  let __strTokenStart = 0
  // One entry per open template, outermost first: -1 means literal text;
  // otherwise it counts unmatched `{` inside `${...}`, excluding its opening brace.
  const templateStack = []
  let offset = 0
  let skip = 0
  if (customizable && progress) {
    offset = progress.start
    const state = progress.state
    if (state) {
      ;[last, beforeLast, previousType, previousText, __jsxEnter, __jsxTag, __jsxExprDepth,
        __jsxTagExpr, __strQuote, skip] = state
      for (const frame of state[10]) jsxContexts.push(frame)
      for (const depth of state[11]) templateStack.push(depth)
      if (skip) current = code.slice(offset - skip, offset)
      else if (state[12] !== T_BREAK) emit(state[12], '')
    }
  }
  function checkpoint(end, pending, kind) {
    // Bound stack copies on deeply nested input. Continue lexing at any depth.
    if (end < progress.until || code[end - 1] !== '\n' || jsxContexts.length + templateStack.length > 128) return
    progress.save(end, [last, beforeLast, previousType, previousText, __jsxEnter, __jsxTag,
      __jsxExprDepth, __jsxTagExpr, __strQuote, pending, jsxContexts.slice(), templateStack.slice(), kind])
  }
  const inStringQuotes = () => __strQuote !== null
  const inStrTemplateLiterals = () => templateStack.length > 0 && templateStack[templateStack.length - 1] === -1
  const inStrTemplateExpr = () => templateStack.length > 0 && templateStack[templateStack.length - 1] >= 0
  const inStringContent = () => inStringQuotes() || inStrTemplateLiterals()

  /**
   *
   * @param {string} token
   * @returns {number}
   */
  function classify(token) {
    const isLineBreak = token === '\n' || token === '\r\n'
    if (!__jsxEnter && !__jsxTag && !inStringContent() && !hasCustomKeywords && !resolvedTypeKeywords) {
      if (isLineBreak) return T_BREAK
      if (token === ' ') return T_SPACE
      if (token.length === 1 && Signs.has(token)) return T_SIGN
      // Ordinary names cannot be punctuation. Non-ASCII whitespace is
      // accepted by isIdentifier, so keep it on the general path.
      if (/^[a-zA-Z_$][\w$]*$/.test(token)) {
        if (hasKeyword(normalizeKeyword(token))) return last === '.' ? T_IDENTIFIER : T_KEYWORD
        if (isCls(token)) return T_CLS_NUMBER
        return last === '.' && isIdentifier(beforeLast) ? T_PROPERTY : T_IDENTIFIER
      }
    }
    // First checking if they're attributes values
    if (inJsxTag()) {
      if (inStringQuotes()) {
        return T_STRING
      }

      const lastToken = last
      if (isIdentifier(token)) {
        // classify jsx open tag
        if ((lastToken === '<' || lastToken === '</'))
          return T_ENTITY
        if (!__jsxTagExpr && isSpaces(previousText, true))
          return T_PROPERTY
      }
    }
    // Then determine if they're jsx literals
    const isJsxLiterals = inJsxLiterals()
    if (isJsxLiterals) return T_JSX_LITERALS

    // Determine strings first before other types
    if (inStringQuotes() || inStrTemplateLiterals()) {
      return T_STRING
    } else if (resolvedTypeKeywords && resolvedTypeKeywords.has(normalizeKeyword(token))) {
      return last === '.' ? T_IDENTIFIER : T_CLS_NUMBER
    } else if (hasKeyword(normalizeKeyword(token))) {
      return last === '.' ? T_IDENTIFIER : T_KEYWORD
    } else if (isLineBreak) {
      return T_BREAK
    } else if (isSpaces(token)) {
      return T_SPACE
    } else if (isSigns(token)) {
      return T_SIGN
    } else if (isCls(token)) {
      return inJsxTag() && !__jsxTagExpr ? T_IDENTIFIER : T_CLS_NUMBER
    } else {
      if (isIdentifier(token)) {
        const isLastPropDot = last === '.' && isIdentifier(beforeLast)

        if (!inStringContent() && !isLastPropDot) return T_IDENTIFIER
        if (isLastPropDot) return T_PROPERTY
      }
      return T_STRING
    }
  }

  /**
   *
   * @param {number | undefined} [type_]
   * @param {string | undefined} [token_]
   */
  const append = (type_, token_) => {
    if (token_) {
      current = token_
    }
    if (current) {
      type = typeof type_ === 'number' ? type_ : classify(current)
      // Keep the unfinished literal as a source range. Its eventual token
      // classification still sees the complete spelling after resumption.
      if (customizable && progress) emit(type, skip ? current.slice(skip) : current)
      if (customizable && progress && type === T_STRING && inStringContent()) {
        for (let lf = current.indexOf('\n', skip); lf >= 0; lf = current.indexOf('\n', lf + 1)) {
          checkpoint(offset + lf + 1 - skip, lf + 1, type)
        }
      }
      if (type !== T_SPACE && type !== T_BREAK) {
        beforeLast = last
        previousType = type
        last = current
      }
      if (inJsxTag() && type === T_SIGN) {
        if (current === '{' || current === '${') __jsxTagExpr++
        if (current === '}') __jsxTagExpr--
      }
      previousText = current
      if (customizable && progress) {
        offset += current.length - skip
        skip = 0
        if (type !== T_STRING && current.endsWith('\n') && (type !== T_COMMENT || current.startsWith('//'))) checkpoint(offset, 0, type)
      } else if (emit) emit(type, current)
      else tokens.push([type, current])
    }
    current = ''
  }
  // Keep the uncommon JSX, generic and regex branches outside the hot loop.
  function scanMarkup(i, curr, prev, next) {
    // Parse type arguments in JavaScript mode even when surrounded by JSX.
    if (supportsJsx && curr === '<' && !inStringContent() && !inJsxLiterals()) {
      const lhs = current.trim() || last
      const followsValue = (isIdentifier(lhs) && !hasKeyword(lhs)) ||
        isCls(lhs) || lhs === ')' || lhs === ']'
      const end = typeArgumentEnd(code, i, unmatchedTypeArguments, progress)
      if (end > i && (followsValue || isTypeParameterListStart(code, end, progress))) {
        append()
        if (customizable && progress) progress.until = Math.max(progress.until, end)
        const nested = { jsx: false, typescript: tsKeywords() === Keywords_Ts }
        if (customizable) {
          for (const [kind, value] of tokenize(code.slice(i, end), { ...mergedOptions, ...nested })) append(kind, value)
        } else {
          // Fixed presets never reclassify keys. Stream type arguments directly.
          scan(code.slice(i, end), nested, append)
        }
        i = end - 1
        return i
      }
    }

    if (__jsxChild()) {
      if (curr === '{') {
        append()
        append(T_SIGN, curr)
        __jsxExprDepth = 1
        return i
      }
    }

    if (supportsJsx && curr === '<' && !inStringContent() && (next === '>' || code.slice(i, i + 3) === '</>')) {
      append()
      const closing = next === '/'
      if (closing) closeJsx()
      else openJsx(0)
      append(T_SIGN, closing ? '</>' : '<>')
      i += closing ? 2 : 1
      return i
    }

    if (__jsxEnter) {
      // <: open tag sign
      // new '<' not inside jsx
      if ((!__jsxTag || __jsxTagExpr) && curr === '<' && !inStringContent() && (next === '/' || isIdentifierChar(next))) {
        append()
        if (next === '/') {
          // close tag
          __jsxTag = 2
          current = '</'
          i++
        } else {
          // open tag
          openJsx(1)
          current = curr
        }
        append(T_SIGN)
        return i
      }
      if (__jsxTag) {
        // >: open tag close sign or closing tag closing sign
        // and it's not `=>` or `/>`
        // `curr` could be `>` or `/`
        if (curr === '>' && !'/='.includes(prev) && !inStringContent() && !__jsxTagExpr) {
          append()
          if (__jsxTag === 1) {
            __jsxTag = 0
          } else {
            closeJsx()
          }
          append(T_SIGN, curr)
          return i
        }

        // Self-closing tag: restore the containing element or expression.
        if (curr === '/' && next === '>' && !inStringContent() && !__jsxTagExpr) {
          // if current token is not part of close tag sign, push it first
          if (current !== '<' && current !== '/') {
            append()
          }

          closeJsx()

          current = '/>'
          i++
          append(T_SIGN)
          return i
        }

        // `prop=<Element />`: an element used as an unbraced attribute value
        if (curr === '<' && !inStringContent() && !__jsxTagExpr && isIdentifierChar(next) &&
          (current.trim() || last) === '=') {
          append()
          openJsx(1)
          current = curr
          append(T_SIGN)
          return i
        }

        // <: open tag sign
        if (curr === '<' && !inStringContent() && !__jsxTagExpr) {
          append()
          current = curr
          append(T_SIGN)
          return i
        }

        // jsx property
        // `-` in data-prop / aria-label. Consume the complete attribute as one property.
        if (curr === '-' && current && !inStringContent() && !inJsxLiterals()) {
          let end = i + 1
          while (end < code.length && /[$\w-]/.test(code[end])) end++
          append(T_PROPERTY, current + code.slice(i, end))
          i = end - 1
          return i
        }
        // `=` in property=<value>
        if (next === '=' && !inStringContent()) {
          // if current is not a space, ensure `prop` is a property
          if (!isSpaces(curr)) {
            // If there're leading spaces, append them first
            if (isSpaces(current)) {
              append()
            }

            // Now check if the accumulated token is a property
            const prop = current + curr
            if (isIdentifier(prop)) {
              append(T_PROPERTY, prop)
              return i
            }
          }
        }
      }
    }

    // if it's not in a jsx tag declaration or a string, close child if next is jsx close tag
    if (supportsJsx && !__jsxTag && curr === '<' && (isIdentifierChar(next) || next === '/')) {
      let prevNonSpace = i - 1
      while (prevNonSpace >= 0 && isSpace(code, prevNonSpace)) prevNonSpace--
      const prevChar = prevNonSpace >= 0 ? code[prevNonSpace] : ''

      const lastType = previousType
      const lastTok = last
      // Without a space before `<`, the LHS is often still in `current` (not flushed), so `last` is stale.
      let typeArgFromPending = false
      let jsxFromPending = false
      if (current && !isSpaces(current)) {
        const w = current
        // Unflushed LHS before `<`: numbers/null/Upper (isCls), and booleans, behave like `foo<` (type
        // args / `<`). Any other keyword (`return`, `void`, â€¦) is JSX-friendly â€” no keyword allowlist.
        if (isCls(w) || w === 'true' || w === 'false') {
          typeArgFromPending = true
        } else if (hasKeyword(w) && isIdentifier(w)) {
          jsxFromPending = true
        } else if (isIdentifier(w)) {
          typeArgFromPending = true
        }
      }

      const isTsTypeArgStart =
        curr === '<' &&
        /[$\w\]\)]/.test(prevChar) &&
        (typeArgFromPending ||
          (!jsxFromPending &&
            (lastType === T_IDENTIFIER ||
              lastType === T_CLS_NUMBER ||
              (lastType === T_SIGN && (lastTok === ')' || lastTok === ']')))))
      if (curr === '<' && (next === '/' || isAlpha(next))) {
        if (
          !isTsTypeArgStart &&
          !inStringContent() &&
          !inJsxLiterals()
        ) {
          append()
          if (next === '/') __jsxTag = 2
          else openJsx(1)
        }
      }
    }

    return -1
  }

  function scanRegex(i) {
    const start = i++

    let foundClose = false

    // `/` is literal inside regex character classes, e.g. `[/]`.
    let inCharClass = false

    // traverse to find closing regex slash
    for (; i < code.length && code[i] !== '\n'; i++) {
      const ch = code[i]
      if (ch === '\\') {
        if (code[i + 1] === '\n') break
        i++
        continue
      }
      if (ch === '[') inCharClass = true
      if (ch === ']') inCharClass = false
      if (ch === '/' && !inCharClass) {
        foundClose = true
        // end of regex, append regex flags
        while (code.charCodeAt(i + 1) >= 97 && code.charCodeAt(i + 1) <= 122) {
          i++
        }
        break
      }
    }

    if (start !== i && foundClose) {
      // If current line is fully closed with string quotes or regex slashes,
      // add them to tokens
      current = code.slice(start, i + 1)
      append(T_STRING)
    } else {
      // If it doesn't match any of the above, just leave it as operator and move on
      current = '/'
      append()
      i = start
    }
    return i
  }

  // Most plain JS runs consist of identifiers, punctuation and spaces.
  // Keep the final token pending so JSX and type argument lookahead still
  // see exactly the same left-hand side.
  const simple = /[\w$\x80-\uffff]+|[;:,()=+!&|%#@?*.^~-]|\r?\n| +/y
  const basic = onCommentStart === isCommentStart_Js && !hasCustomKeywords && !resolvedTypeKeywords
  /** @param {number} i */
  function scanPlain(i) {
    simple.lastIndex = i
    let kind
    while (simple.test(code)) {
      const end = simple.lastIndex
      const ch = code[i]
      if (ch === ' ') {
        if (current && kind !== T_SPACE && !isSpaces(current)) {
          append(kind)
          append(T_SPACE, ' ')
          current = code.slice(i + 1, end)
        } else current += code.slice(i, end)
        if (code[end] === '<') append(T_SPACE)
        kind = T_SPACE
      } else if (isWord(ch)) {
        if (current && !isWord(current[current.length - 1])) append(kind)
        current += code.slice(i, end)
        kind = undefined
      } else {
        append(kind)
        if (ch === '\r' || ch === '\n') append(T_BREAK, code.slice(i, end))
        else current = ch
        kind = T_SIGN
      }
      i = end
    }
    return i
  }

  for (let i = customizable && progress ? progress.start : 0; i < code.length; i++) {
    if (basic && !__jsxEnter && !__jsxTag && !inStringContent()) {
      i = scanPlain(i)
      if (i === code.length) break
    }
    const curr = code[i]
    const prev = code[i - 1]
    const next = code[i + 1]

    // Determine string quotation outside of jsx literals and template literals.
    // Inside jsx literals or template literals, string quotation is still part of it.
    if (isSingleQuotes(curr) && !inJsxLiterals() && !inStrTemplateLiterals()) {
      append()
      let isStringClose = false
      if (__strQuote && curr === __strQuote) {
        __strQuote = null
        isStringClose = true
      } else if (!__strQuote) {
        __strQuote = curr
        __strTokenStart = tokens.length
      }

      append(T_STRING, curr)
      if (customizable && mergedOptions.keys && isStringClose && isPropertyKey(code, i, mergedOptions.keys)) {
        for (let tokenIndex = __strTokenStart; tokenIndex < tokens.length; tokenIndex++) {
          tokens[tokenIndex][0] = T_PROPERTY
        }
      }
      continue
    }

    if (isTemplateQuote(curr) && !inStringQuotes() && !inJsxLiterals()) {
      append()
      if (inStrTemplateLiterals()) templateStack.pop()
      else templateStack.push(-1)
      append(T_STRING, curr)
      continue
    }

    if (inStrTemplateLiterals()) {
      if (curr === '$' && next === '{') {
        append(T_STRING)
        templateStack[templateStack.length - 1] = 0
        append(T_SIGN, '${')
        i++
        continue
      }
    }

    if (inStrTemplateExpr() && !inStringQuotes() && !inJsxLiterals()) {
      const depthIndex = templateStack.length - 1
      if (curr === '{') templateStack[depthIndex]++
      if (curr === '}') {
        if (templateStack[depthIndex] === 0) {
          append()
          templateStack[depthIndex] = -1
          append(T_SIGN, curr)
          continue
        }
        templateStack[depthIndex]--
      }
    }

    if (__jsxEnter || curr === '<') {
      const consumed = scanMarkup(i, curr, prev, next)
      if (consumed >= 0) {
        i = consumed
        continue
      }
    }

    const isQuotationChar = isSingleQuotes(curr) || isTemplateQuote(curr)
    const isStringTemplateLiterals = inStrTemplateLiterals()
    const isRegexChar = supportsRegex && (!__jsxEnter || __jsxExprDepth > 0 || __jsxTagExpr > 0) && curr === '/' && !isCommentStart_Js(curr, next)
    const isJsxLiterals = inJsxLiterals()

    // string quotation
    if (isQuotationChar || isStringTemplateLiterals || isSingleQuotes(__strQuote)) {
      current += curr
      // Consume the escaped character before the next delimiter check.
      if (curr === '\\') current += code[++i] || ''
      // Inside string content only quotes, escapes and template delimiters change state.
      const stops = __strQuote ? '"\'\\' : inStrTemplateLiterals() ? '`$\\' : ''
      if (stops) {
        let end = i + 1
        while (end < code.length && !stops.includes(code[end])) end++
        current += code.slice(i + 1, end)
        i = end - 1
      }
    } else if (isRegexChar) {
      append()
      const lastType = previousType
      const lastToken = last
      // Special cases that are not considered as regex:
      // * (expr1) / expr2: `)` before `/` operator is still in expression
      // * <non comment start>/ expr: non comment start before `/` is not regex
      if (
        isRegexChar &&
        lastType !== -1 &&
        !(
          (lastType === T_SIGN && ')' !== lastToken) ||
          lastType === T_COMMENT
        )
      ) {
        current = curr
        append()
        continue
      }

      i = scanRegex(i)
    } else if (onCommentStart(curr, next, i, code)) {
      append()
      const start = i
      const startCommentType = onCommentStart(curr, next, i, code)

      // just match the comment, commentType === true
      // inline comment, commentType === 1
      // block comment, commentType === 2
      if (!customizable) {
        const block = Number(next === '*')
        const end = code.indexOf(block ? '*/' : '\n', i - block)
        i = end < 0 ? code.length : end + block
      } else if (startCommentType) {
        for (; i < code.length; i++) {
          const endCommentType = onCommentEnd(code[i - 1], code[i], i, code, start)
          if (endCommentType == startCommentType) break
        }
      }
      current = code.slice(start, i + 1)
      append(T_COMMENT)
    } else if (curr === ' ' || curr === '\n' || (curr === '\r' && next === '\n')) {
      if (
        curr === ' ' &&
        (
          (isSpaces(current) || !current) ||
          isJsxLiterals
        )
      ) {
        let end = i + 1
        while (code[end] === ' ') end++
        current += code.slice(i, end)
        i = end - 1
        if (code[end] === '<') {
          append()
        }
      } else {
        append()
        current = curr
        if (curr === '\r') {
          current = '\r\n'
          i++
        }
        append()
      }
    } else {
      if (__jsxExprDepth && curr === '}') {
        append()
        current = curr
        append()
        __jsxExprDepth--
      } else if (
        // it's jsx literals and is not a jsx bracket
        (isJsxLiterals && !JSXBrackets.has(curr)) ||
        // it's template literal content (including quotes)
        inStrTemplateLiterals() ||
        // same type char as previous one in current token
        ((isWord(curr) === isWord(current[current.length - 1]) || __jsxChild()) && !Signs.has(curr))
      ) {
        current += curr
        // JSX text only changes state at brackets, spaces, line breaks and comment slashes.
        if (isJsxLiterals && !JSXBrackets.has(curr) && onCommentStart === isCommentStart_Js) {
          let end = i + 1
          while (end < code.length && !' \n\r/<>{}[]'.includes(code[end])) end++
          current += code.slice(i + 1, end)
          i = end - 1
        }
      } else {
        if (prev === '<' && curr === '/') {
          current = '</'
        }
        append()

        if (prev !== '<' || curr !== '/') {
          current = curr

        }
        if (curr === '<' && next === '/' || curr === '/' && next === '>') {
          current = curr + next
          append()
          i++
        }
        else if (JSXBrackets.has(curr)) append()
      }
      if (__jsxExprDepth && curr === '{') __jsxExprDepth++
    }
  }

  append()

  return tokens
}

export { tokenize }
// Build input for the fixed and customizable scanners.
export { isWord }

/**
 * @typedef {Object} HighlightOptions
 * @property {Set<string>} [keywords]
 * @property {Set<string>} [typeKeywords]
 * @property {(curr: string, next: string, index: number, code: string) => number | boolean} [onCommentStart]
 * @property {(prev: string, curr: string, index: number, code: string, start: number) => number | boolean} [onCommentEnd]
 * @property {':' | '='} [keys] Separator after a quoted key.
 * @property {boolean} [jsx] Whether JSX tag parsing is enabled.
 * @property {boolean} [regex] Whether JavaScript-style regular expressions are enabled.
 * @property {boolean} [templateStrings] Whether JavaScript template strings are enabled.
 * @property {boolean} [caseInsensitive] Whether keyword matching ignores case.
 * @property {boolean} [typescript] Override heuristic TypeScript detection.
 * @property {(line: import('../core.js').AnnotateLine) => void} [annotateLine]
 */
