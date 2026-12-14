export const keywords: Set<string>;
export const typeKeywords: Set<string>;
export function onCommentStart(curr: string, next: string): 1 | 0 | 2;
export function onCommentEnd(prev: string, curr: string): 1 | 0 | 2;
