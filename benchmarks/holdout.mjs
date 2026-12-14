// Non-repeated inputs reserved for validation after optimization.
import { existsSync, readFileSync } from 'node:fs'

function fixture(file, source) {
  const local = new URL(file, import.meta.url)
  return readFileSync(existsSync(local) ? local : new URL(source, import.meta.url), 'utf8')
}

const files = {
  javascript: fixture('shared.js', '../lib/shared.js'),
  typescript: fixture('decode.ts', '../src/decode.ts'),
  python: `from collections import Counter
from pathlib import Path

def top_words(folder: Path, limit: int = 20):
    counts = Counter()
    for path in folder.rglob("*.txt"):
        with path.open(encoding="utf-8") as stream:
            for line in stream:
                counts.update(word.casefold() for word in line.split() if word.isalpha())
    return [(word, f"{count:,}") for word, count in counts.most_common(limit)]

print(top_words(Path("café 🐈")))`,
  sql: `WITH ranked AS (
    SELECT u.id, u.name, o.created_at AT TIME ZONE 'UTC' AS placed,
           ROW_NUMBER() OVER (PARTITION BY u.id ORDER BY o.created_at DESC) AS pos
      FROM users AS u LEFT JOIN orders AS o ON o.user_id = u.id
     WHERE u.status <> 'inactive' AND u.name LIKE 'D''%'
)
SELECT name, placed FROM ranked WHERE pos = 1 ORDER BY placed DESC;`,
  html: `<!doctype html>
<html lang="hy"><head>
<style>button:focus { outline: 2px solid #123456 }</style>
</head><body>
<button aria-label="Բարեւ">Hello &amp; welcome</button>
<script type="module">document.querySelector('button').onclick = () => console.log(2 < 3)</script>
</body></html>`,
  css: `@media (prefers-color-scheme: dark) {
  :root { --shade: oklch(0.68 0.14 240 / 90%); }
  section:has(> .item[data-open="true"]) {
    background: linear-gradient(45deg, var(--shade), transparent);
    & > a::before { content: "↗"; margin-inline-end: .5em; }
  }
}`,
  rust: `use std::collections::HashMap;

fn find<'a>(map: &'a HashMap<String, usize>, key: &str) -> Result<&'a usize, String> {
    map.get(key).ok_or_else(|| format!("missing key: {key}"))
}

fn main() {
    let names = HashMap::from([(String::from("世界"), 7)]);
    if let Ok(value) = find(&names, "世界") {
        println!("{value}");
    }
}`,
  json: JSON.stringify({ title: 'A&B', rows: Array.from({length: 320}, (_, i) => i * i), label: '<script>' }),
}
export const languages = Object.keys(files)
export const corpus = Object.entries(files).map(([language, content]) => ({
  language, content: content.replaceAll('\r\n', '\n').trimEnd(), count: 1,
}))
corpus.push({ language: 'typescript', content: 'export const f = (x: string) => { /* editing 🛠', count: 1 })
