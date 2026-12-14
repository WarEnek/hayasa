// Deterministic, LF-only inputs. Each large file contains distinct records.
const snippets = {
  javascript: i => `// Cart ${i} 🛒
export async function total${i}(items, rate = 1.05) {
  const rows = items.filter(({ price }) => price > 0 && price < ${1000+i})
  return rows.reduce((sum, row) => sum + row.price * (row.qty ?? 1), 0) * rate
}`,
  typescript: i => `interface Page${i}<T> { data: readonly T[]; next?: string }
export function pick${i}<T extends { id: number }>(page: Page${i}<T>): T | undefined {
  return page.data.find(entry => entry.id === ${i})
}`,
  python: i => `def normalize_${i}(rows: list[dict]) -> list[str]:
    """Format active users & skip missing names."""
    return [f"{row['name'].strip()}: {row['score']:.2f}"
            for row in rows if row.get("name") and row["score"] > ${i}]`,
  sql: i => `-- Regional totals
WITH totals AS (
  SELECT region, SUM(amount) AS revenue FROM orders
  WHERE status = 'paid' AND account_id = ${i} GROUP BY region
)
SELECT * FROM totals WHERE revenue > 0 ORDER BY revenue DESC LIMIT 20;`,
  html: i => `<section id="card-${i}" aria-label="Résumé">
  <a href="/items/${i}?view=full&amp;lang=en">Details &amp; pricing</a>
  <!-- availability -->
  <button data-count="${i}" type="button">Add 🛒</button>
</section>`,
  css: i => `/* Card ${i} */
.card-${i}:hover > a[href^="/items/"] {
  --accent: #36c;
  color: var(--accent);
  padding: clamp(1rem, ${i}vw, 2rem);
  transform: translateX(-2px);
}`,
  rust: i => `pub fn active_${i}(rows: &[Option<u32>]) -> Vec<u32> {
    // Keep values above the threshold
    rows.iter().filter_map(|&n| n).filter(|n| *n > ${i}).collect()
}`,
  json: i => JSON.stringify({ id: i, name: 'Zoë 🛒', enabled: true, tags: ['a&b', '<test>'], meta: { price: i + 0.99, note: null } }, null, 2),
}

export const languages = Object.keys(snippets)
export const corpus = [1, 64].flatMap(count => languages.map(language => {
  const fragments = Array.from({ length: count }, (_, i) => snippets[language](i + 1))
  const content = language === 'json' ? '[\n' + fragments.join(',\n') + '\n]' : fragments.join('\n\n')
  return { language, content, count }
}))
