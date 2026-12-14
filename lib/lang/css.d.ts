export const keywords: Set<string>;
export const word: RegExp;
export function onCommentStart(currentChar: string, nextChar: string): 1 | 0;
export function onCommentEnd(prevChar: string, currChar: string): 1 | 0;
export function onLiteral(curr: string, index: number, code: string): number;
export function tokenize(code: string, options: import("../core.js").ParseOptions): [number, string][];
