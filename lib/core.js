// @ts-check

import {
  assemble, lineBuilder, generate, render, SugarHigh, T_BREAK, T_CLASS, T_COMMENT, T_IDENTIFIER,
  T_KEYWORD, T_PROPERTY, T_SIGN, T_SPACE, T_STRING,
} from './shared.js'

const signs = '+-*/%=!&|^~?:.,;()[]{}<>#@\\'
const noComment = () => 0
const emptyKeywords = new Set()

/** @param {string} value @param {number} i */
const isWord = (value, i) => {
  const c = value.charCodeAt(i)
  return c < 128
    ? c >= 97 && c <= 122 || c >= 65 && c <= 90 || c >= 48 && c <= 57 || c === 95 || c === 36
    : /[\p{L}\p{N}]/u.test(value[i])
}
/** @param {number} c */
const isDigitCode = (c) => c >= 48 && c <= 57
/** @param {string} code @param {number} index */
const isInlineSpace = (code, index) => {
  const c = code.charCodeAt(index)
  return c < 128 ? c === 32 || c === 9 || c === 11 || c === 12 : /\s/.test(code[index])
}

/** @param {string} value */
const isUpperStart = (value) => {
  const c = value.charCodeAt(0)
  return c < 128 ? c >= 65 && c <= 90 : /^\p{Lu}/u.test(value)
}

/**
 * A key is followed by its separator; a bare `key:` also needs space after it, unlike `http://`.
 * @param {string} code @param {number} index @param {string} sign @param {boolean} [bare]
 */
function isKey(code, index, sign, bare) {
  while (isInlineSpace(code, index)) index++
  const next = code[index + 1]
  return code[index] === sign && (sign === '=' ? !'=>'.includes(next) : !bare || !next || /\s/.test(next))
}

/**
 * General-purpose lexer for keyword, string, comment, and punctuation based languages.
 * Complex language presets may supply `tokenize` to replace this stage.
 * @param {string} code
 * @param {HighlightOptions | undefined} options
 * @returns {Array<[number, string]>}
 */
function tokenize(code, options) {
  if (typeof options?.tokenize === 'function') return options.tokenize(code, options)

  /** @type {Array<[number, string]>} */
  const tokens = []
  scan(code, options, (type, value) => tokens.push([type, value]))
  return tokens
}

/**
 * @param {string} code
 * @param {ParseOptions | undefined} options
 * @param {(type: number, value: string) => void} emit
 */
function scan(code, options, emit) {
  const keywords = options?.keywords || emptyKeywords
  const typeKeywords = options?.typeKeywords || emptyKeywords
  const onCommentStart = options?.onCommentStart || noComment
  const onCommentEnd = options?.onCommentEnd || noComment
  // Only a sticky pattern matches at the cursor; others would search ahead or never advance.
  const word = options?.word?.sticky ? options.word : undefined
  const insensitive = options?.caseInsensitive
  let lastSignificant = ''

  for (let i = 0; i < code.length;) {
    const curr = code[i]
    const next = code[i + 1]

    const commentType = onCommentStart(curr, next, i, code)
    if (commentType) {
      const start = i++
      const end = options?.commentEnds?.[+commentType - 1]
      if (end) {
        // Match the first end at or after the second code unit, as the
        // callback loop does, including overlapping delimiters.
        const stop = code.indexOf(end, i + 1 - end.length)
        i = stop < 0 ? code.length : stop + end.length
      } else {
        while (i < code.length) {
          if (onCommentEnd(code[i - 1], code[i], i, code, start) == commentType) {
            i++
            break
          }
          i++
        }
      }
      lastSignificant = code.slice(start, i)
      emit(T_COMMENT, lastSignificant)
      continue
    }

    const literalLength = options?.onLiteral?.(curr, i, code)
    if (literalLength && Number.isSafeInteger(literalLength) && literalLength > 0) {
      lastSignificant = code.slice(i, i + literalLength)
      emit(T_STRING, lastSignificant)
      i += literalLength
      continue
    }

    if (curr === '\n' || (curr === '\r' && next === '\n')) {
      const lineBreak = curr === '\r' ? '\r\n' : curr
      emit(T_BREAK, lineBreak)
      i += lineBreak.length
      continue
    }

    if (isInlineSpace(code, i)) {
      const start = i++
      while (i < code.length && isInlineSpace(code, i)) i++
      emit(T_SPACE, code.slice(start, i))
      continue
    }

    // A preset word pattern runs before strings, so it can claim apostrophes such as Rust `'a`.
    if (word) word.lastIndex = i
    // Ignore zero-width matches so the scanner always advances.
    const wordEnd = word?.test(code) && word.lastIndex > i ? word.lastIndex : 0

    if (!wordEnd && (curr === '"' || curr === "'")) {
      const quote = curr
      const start = i++
      while (i < code.length) {
        if (code[i] === '\\') {
          i++
        } else if (code[i] === quote) {
          i++
          break
        }
        i++
      }
      const value = code.slice(start, i)
      lastSignificant = value
      emit(options?.keys && isKey(code, i, options.keys) ? T_PROPERTY : T_STRING, lastSignificant)
      continue
    }

    if (wordEnd || isWord(code, i)) {
      const start = i++
      if (wordEnd) i = wordEnd
      else while (i < code.length && isWord(code, i)) i++
      if (isDigitCode(curr.charCodeAt(0)) && code[i] === '.' && isDigitCode(code.charCodeAt(i + 1))) {
        i++
        while (i < code.length && isWord(code, i)) i++
      }
      const value = code.slice(start, i)
      const normalized = insensitive ? value.toLowerCase() : value
      const type = typeKeywords.has(normalized)
        ? T_CLASS
        : keywords.has(normalized)
          ? T_KEYWORD
          : lastSignificant === '.' || options?.keys && isKey(code, i, options.keys, true)
            ? T_PROPERTY
            : (isDigitCode(value.charCodeAt(0)) || value === 'null' || isUpperStart(value))
              ? T_CLASS
              : T_IDENTIFIER
      lastSignificant = value
      emit(type, lastSignificant)
      continue
    }

    if (signs.includes(curr)) {
      // A run of dots (`..`, `...`) is one operator, so only a single `.` starts a property.
      const start = i++
      if (curr === '.') while (code[i] === '.') i++
      lastSignificant = i === start + 1 ? curr : code.slice(start, i)
      emit(T_SIGN, lastSignificant)
      continue
    }

    lastSignificant = curr
    emit(T_STRING, lastSignificant)
    i++
  }
}

/**
 * @param {string} code
 * @param {ParseOptions | undefined} options
 * @param {(line: ParsedLine) => void} [emit]
 */
function parseLines(code, options, emit) {
  const rows = lineBuilder(code, emit)
  scan(code, options, rows.append)
  return rows.finish()
}

/** @param {string} code @param {ParseOptions | undefined} options */
function parse(code, options) {
  const parsed = typeof options?.tokenize === 'function'
    ? assemble(code, options.tokenize(code, options))
    : parseLines(code, options)
  if (options?.annotateLine) {
    for (const line of parsed.lines) options.annotateLine(line)
  }
  return parsed
}

/**
 * @param {string} code
 * @param {ParseOptions} options
 * @param {(line: ParsedLine) => void} emit
 */
export function visitParsedLines(code, options, emit) {
  if (options.tokenize || options.annotateLine) {
    for (const line of parse(code, options).lines) emit(line)
  } else {
    parseLines(code, options, emit)
  }
}

export { generate, parse, render, SugarHigh, tokenize }

/**
 * @typedef {Object} ParseOptions
 * @property {readonly string[]} [commentEnds]
 * @property {Set<string>} [keywords]
 * @property {Set<string>} [typeKeywords]
 * @property {(curr: string, next: string, index: number, code: string) => number | boolean} [onCommentStart]
 * @property {(prev: string, curr: string, index: number, code: string, start: number) => number | boolean} [onCommentEnd]
 * @property {(curr: string, index: number, code: string) => number | null | undefined} [onLiteral]
 * @property {':' | '='} [keys] Separator after a key; the word or quoted string before it is a property.
 * @property {boolean} [caseInsensitive]
 * @property {RegExp} [word] Sticky (`y`) pattern for words the default lexer would split, such as CSS `font-size` or Rust `'a`.
 * @property {(code: string, options: ParseOptions) => Array<[number, string]>} [tokenize]
 * @property {(line: AnnotateLine) => void} [annotateLine]
 */

/**
 * @typedef {Object} DisplayOptions
 * @property {Partial<Record<TokenType, string>>} [cx]
 * @property {(token: MarkToken) => void} [mark]
 * @property {(line: MarkLine) => void} [markLine]
 */

/**
 * @typedef {'identifier' | 'keyword' | 'string' | 'class' | 'property' | 'entity' | 'jsxliterals' | 'sign' | 'comment' | 'break' | 'space'} TokenType
 * @typedef {{
 *   type: TokenType
 *   value: string
 *   className: string
 *   style: Record<string, string | number>
 *   properties: Record<string, string | number | boolean>
 * }} MarkToken
 * @typedef {{ type: TokenType, value: string }} ParsedToken
 * @typedef {{
 *   index: number
 *   value: string
 *   tokens: ParsedToken[]
 *   annotations: string[]
 * }} ParsedLine
 * @typedef {ParsedLine} AnnotateLine
 * @typedef {ParsedLine & {
 *   className: string
 *   style: Record<string, string | number>
 *   properties: Record<string, string | number | boolean>
 * }} MarkLine
 * @typedef {{ value: string, lines: ParsedLine[] }} ParsedCode
 */
