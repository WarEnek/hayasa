// @ts-check
export const onCommentStart = (currentChar, nextChar) => {
  if (currentChar !== '/') return 0
  return nextChar === '/' ? 1 : nextChar === '*' ? 2 : 0
}

export const onCommentEnd = (prevChar, currChar) => {
  if (currChar === '\n') return 1
  return prevChar === '*' && currChar === '/' ? 2 : 0
}
