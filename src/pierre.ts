// Adapter for the rendering contract used by @pierre/diffs 1.4.2 FileDiff.

import { languageNames } from "./language-catalog.js";
import { highlightSyntax, type SyntaxToken } from "./highlight.js";

interface Theme {
  name: string;
  type: string;
  colors: Record<string, string>;
}
interface ElementNode {
  type: "element";
  tagName: string;
  properties: Record<string, string>;
  children: (ElementNode | { type: "text"; value: string })[];
}
interface RangeDecoration {
  start: { line: number; character: number };
  end: { line: number; character: number };
  properties: Record<string, string>;
}
interface DiffOptions {
  lang: string;
  theme?: string;
  cssVariablePrefix: string;
  decorations?: RangeDecoration[];
  transformers: {
    line?: (node: ElementNode, index: number) => void;
    pre?: (node: ElementNode) => void;
  }[];
}

export const bundledLanguages = Object.fromEntries(
  languageNames.map((name) => [name, async () => ({ default: name })]),
);
export function createHighlighter() {
  const themes = new Map<string, Theme>();
  const languages = new Set<string>();
  function getTheme(name: string) {
    const theme = themes.get(name);
    if (!theme) throw new Error(`Unknown diff theme ${name}`);
    return theme;
  }
  return {
    loadThemeSync(theme: Theme) {
      themes.set(theme.name, theme);
    },
    loadLanguageSync(id: string) {
      languages.add(id);
    },
    getTheme,
    dispose() {
      themes.clear();
      languages.clear();
    },
    codeToHast(source: string, options: DiffOptions) {
      const rows = highlightSyntax(
        source,
        languages.has(options.lang) ? options.lang : "text",
      ).tokens;
      const theme = options.theme ? getTheme(options.theme).type : undefined;
      const code = element("code");
      const ranges = new Map<number, RangeDecoration[]>();
      for (const d of options.decorations ?? []) {
        const group = ranges.get(d.start.line) ?? [];
        group.push(d);
        ranges.set(d.start.line, group);
      }
      for (const [index, row] of rows.entries()) {
        const line = renderLine(
          row,
          ranges.get(index) ?? [],
          options.cssVariablePrefix,
          theme,
        );
        for (const transformer of options.transformers)
          transformer.line?.(line, index + 1);
        code.children.push(line);
      }
      const pre = element("pre");
      pre.children.push(code);
      for (const transformer of options.transformers) transformer.pre?.(pre);
      return { type: "root", children: [pre] };
    },
  };
}

const fontStyles = [
  [1, "font-style:italic"],
  [2, "font-weight:bold"],
  [4, "text-decoration:underline"],
] as const;

function renderLine(
  row: SyntaxToken[],
  ranges: RangeDecoration[],
  prefix: string,
  theme?: string,
) {
  const line = element("span");
  let position = 0;
  let rangeIndex = 0;
  for (const token of row) {
    const dark = token.htmlStyle["--syntax-dark"];
    let style = theme
      ? `color:${theme === "dark" ? dark : token.color}`
      : `${prefix}light:${token.color};${prefix}dark:${dark}`;
    if (token.fontStyle) {
      for (const [mask, declaration] of fontStyles) {
        if (token.fontStyle & mask) {
          style += theme
            ? `;${declaration}`
            : `;${prefix}light-${declaration};${prefix}dark-${declaration}`;
        }
      }
    }
    const start = position;
    const end = start + token.content.length;
    while (position < end) {
      const range = ranges[rangeIndex];
      if (range && range.end.character <= position) {
        rangeIndex++;
        continue;
      }
      const marked = range && range.start.character <= position;
      const stop = Math.min(
        end,
        marked ? range.end.character : (range?.start.character ?? end),
      );
      const span = element("span", {
        style,
        ...(marked ? range.properties : {}),
      });
      span.children.push({
        type: "text",
        value: token.content.slice(position - start, stop - start),
      });
      line.children.push(span);
      position = stop;
    }
  }
  return line;
}
function element(
  tagName: string,
  properties: Record<string, string> = {},
): ElementNode {
  return { type: "element", tagName, children: [], properties };
}

// These factories are referenced by Pierre's engine selection even though the preset lexer is engine-independent.
export function createJavaScriptRegexEngine() {
  return highlightSyntax;
}
export function createOnigurumaEngine() {
  return highlightSyntax;
}
export function transformerStyleToClass() {
  const styles = new Map<string, string>();
  return {
    span(node: ElementNode) {
      const style = node.properties.style;
      if (!style) return;
      const name = styles.get(style) ?? `hl-${styles.size}`;
      styles.set(style, name);
      node.properties.class = name;
    },
    getCSS() {
      return Array.from(styles, ([style, name]) => `.${name}{${style}}`).join(
        "",
      );
    },
  };
}

export function getTokenStyleObject(token: SyntaxToken) {
  return token.htmlStyle ?? { color: token.color };
}
export function stringifyTokenStyle(style: Record<string, string>) {
  return Object.entries(style)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
}
export function createCssVariablesTheme({
  name,
  variableDefaults,
}: {
  name: string;
  variableDefaults: Record<string, string>;
}) {
  return { name, colors: variableDefaults, type: "light" };
}
export async function codeToHtml(source: string, { lang }: { lang: string }) {
  const { highlight } = await import("../lib/index.js");
  const { lang: normalize } = await import("../lib/lang.js");
  return highlight(source, { lang: normalize(lang) ?? "plaintext" });
}
