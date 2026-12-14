# Historical measurements for 0.1.0

Chrome 158 on Windows, warmed renderer, 18 timed rounds in rotating order after three warm-ups. Median milliseconds per corpus. Catalog rounds average three passes. The baseline is Sugar High 2.8.0 with the existing application rules. Parse timings use the language presets directly. Packet timings include contextual coloring and encoding for dark mode. They exclude transport and DOM rendering.

| Workload | Existing | Hayasa |
| --- | ---: | ---: |
| Parse, 235 catalog examples | 9.63 | 9.07 |
| Parse, 303 additional files | 45.85 | 40.75 |
| Worker packet, catalog | 32.87 | 32.78 |
| Worker packet, additional files | 144.65 | 140.95 |

The packet bundle measured 79,146 bytes gzip versus 79,129 previously. The catalog packet difference is too small to claim a reliable speedup. See [raw local timings](../measurements.json) for all rounds. Columns A, B and C correspond to the existing implementation, the modified core inside the existing implementation, and Hayasa. Parse measurements compare A and B because C uses the same core.

The local comparison covered 1,944 inputs including aliases, incomplete snippets, CRLF, Unicode and empty files. For 1,943 inputs both palettes and token output matched the existing highlighter. Empty Haskell previously threw and now returns one empty row. This comparison measures compatibility with the current Sugar High integration. It does not establish universal Shiki equivalence. Language rules are heuristic and colors may differ on unseen sources.
