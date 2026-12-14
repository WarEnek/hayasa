export const keywords: Set<string>;
export const typeKeywords: Set<string>;
export const caseInsensitive: true;
export function onCommentStart(currentChar: string, nextChar: string): 1 | 0 | 2;
export function onCommentEnd(prevChar: string, currChar: string): 1 | 0 | 2;
