# Runtime details

## Repeated calls in Node

When Node resolves the `module-sync` condition, the HTML entry loads the general engine on demand. It retains at most 32 numeric style plans with a combined array payload of 128 KiB, plus keys and map overhead. Inputs of 32 through 32,768 UTF-16 units use a SHA-256 digest of the UTF-16LE text, language and theme as a lookup key. Source and HTML strings are never stored in the map. Each call escapes its own input. The cache is shared across calls within a module instance. Browser builds and single-language entries do not use this cache. Within a single generated file the Node renderer can also reuse ranges across independent, equal-width blocks that differ only in decimal digits. Ambiguous block boundaries fall back to the normal scanner.

## Repainting with the eight-language renderer

The eight-language entry keeps one weak reference per language for inputs up to 32,768 UTF-16 code units. It records merged paint ranges before rendering the first result. Each range or line break uses one 32-bit word, at most 128 KiB of array storage per language. Repeated calls can repaint the ranges in either theme. Every call builds and escapes its own HTML. Larger inputs bypass reuse.

After an edit, CSS, HTML, JSON, Python, Rust and SQL can reuse ranges before the last safe line break preceding the change. If the text after the next safe break is unchanged, the renderer scans the intervening text and checks the new break. It reuses the suffix only when both scans allow a restart there. Otherwise it scans through the end. Multiline tokens, property access and selector lookahead can prevent reuse. HTML restarts only in ordinary text outside tags, comments and raw bodies. JavaScript and TypeScript rescan changed text because later input can change earlier decisions. Each new eligible revision replaces the previous one.

The weakly referenced object includes the source text and may survive until garbage collection. Collection can also remove it between calls, so a hit is never guaranteed. Environments without `WeakRef` always scan the input. Use an isolated worker if the lifetime of source text matters.

## Browser rendering

For text supplied by users, use a dedicated worker. The source distribution includes a complete example in `examples/playground.mjs`. In Vite, import `HayasaWorker` from `@warenek/hayasa/worker?worker` and pass `() => new HayasaWorker()` to the guard.

The guard falls back to plain text after 1,500 ms or above 262,144 UTF-16 units, 20,000 lines or 16,384 units per line. It terminates the worker after each request. Cancel obsolete requests and bound concurrency. The synchronous APIs have no hard CPU or memory limits.

`visitRuns(packet, source, callback)` validates the packet before calling `callback(row, start, end, paint)`. Offsets use UTF-16 with an exclusive end. Empty lines have no spans. Use the returned line count to preserve trailing blanks. A damaged packet returns undefined. Keep the exact original source and treat the packet as immutable.

## Troubleshooting

- **Plain text or an empty packet.** Check the case-sensitive ID with `codeLanguage`. Unknown languages keep the source in the display API and return an empty packet in the worker API. Check the guard’s reason before retrying.
- **Wrong offsets after an edit.** Pair each packet with the source revision that produced it. Length checks cannot detect every same-length edit.
- **Unexpected colors.** Hayasa uses lexical rules. Report the smallest synthetic input that shows a mismatch, including the theme and language ID.

## Editing and background work

For trusted text, import `createIncrementalHighlighter` from `@warenek/hayasa/incremental`. Call `createIncrementalHighlighter('js', 'dark')` once per editor and `update(content)` after each edit. Read `reusedUnits` for the reused UTF-16 prefix and call `reset()` when switching files. The highlighter retains one source prefix and a private copy of its encoded ranges. A change inside that prefix triggers a full scan. Only simple completed JavaScript, TypeScript, Python and SQL lines qualify. Complex prefixes and other languages use ordinary tokenization. This entry includes the full catalog.

For user input, create a session per view and dispose it on unmount.

```js
import { createWorkerSession } from '@warenek/hayasa/session'
import HayasaWorker from '@warenek/hayasa/worker?worker'

const session = createWorkerSession(() => new HayasaWorker())
const result = await session.tokenize(input, { key: 'editor', priority: 1 })
// Render the source as text if result.status === 'plain'.
session.dispose()
```

The Vite example assumes a HighlightInput named input. See the [complete example](https://hayasa.warenek.com/api.md#highlight-user-input-in-a-worker). A session runs one job at a time with the same limits as the guard. Higher priority runs first among waiting jobs. Equal priorities are FIFO. A new request with the same key cancels its predecessor. Active cancellation terminates the worker and discards its cache. Pass an AbortSignal via the signal option for explicit cancellation. Defaults are 32 waiting jobs and 15 seconds idle time. Set maxQueue and idleMs to suit the view. The worker keeps a single incremental highlighter for the last language and theme.
