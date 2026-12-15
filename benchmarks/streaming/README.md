# Live syntax highlighting in a React chat

These are integration measurements. The UI handles incremental DOM updates. Hayasa 0.2.0-dev.15 supplies the highlighter.

## Browser comparison

Windows, headless Chrome 158.0.8127.108, 1200 × 850. A production React harness mounts StreamingMarkdown and the code renderer. It loads the compiled tile CSS and the packaged workers through loopback with HTTP caching disabled. The real application shell, authentication, network latency and private chats are outside this measurement. Each trial uses fresh pages, rotating the order of the three variants.

The test appends the same TypeScript code in 40 parts at 35 ms intervals. Main measures CDP TaskDuration across streaming, closing and two final frames. It includes browser work on the main thread and excludes worker CPU. Close measures the time from the closing fence to the highlighted DOM. Live counts checkpoints with visible syntax tokens. FPS uses requestAnimationFrame over the entire scenario. Page reports retained JS heap delta and worker reports retained worker JS heap after forced GC. Neither measures total RAM. All times in ms, heaps in MiB. Table entries are medians.

Raw files identify Shiki 4.3.0 as shiki, previous Hayasa as updated and the incremental DOM implementation as fast.

## Streaming, six trials with GPU disabled for stable frame timing

| Scenario | Engine | Main | Total | Close | Live | FPS | Layouts | Page | Worker |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| stream | Shiki | 208.4 | 2303.05 | 537.45 | 0.0 | 60.0 | 43.5 | 2.67 | 2.76 |
| stream | Hayasa before | 346.71 | 1775.35 | 9.75 | 39.0 | 60.0 | 82.0 | 2.86 | 1.0 |
| stream | Hayasa after | 207.77 | 1690.55 | 2.75 | 39.0 | 59.72 | 50.0 | 2.05 | 1.0 |


## Full replay, three trials with default Chrome graphics

| Scenario | Engine | Main | Total | Close | Live | FPS | Layouts | Page | Worker |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| stream | Shiki | 159.99 | 2255.1 | 524.2 | 0 | 48.09 | 43 | 3.03 | 2.75 |
| stream | Hayasa before | 251.34 | 1819.1 | 8 | 39 | 27.89 | 66 | 3.17 | 1.0 |
| stream | Hayasa after | 126.25 | 1753.9 | 2.6 | 39 | 22.62 | 27 | 2.58 | 1.0 |
| cold | Shiki | 70.79 | 561.9 | — | — | — | 2 | 1.65 | 2.74 |
| cold | Hayasa before | 76.08 | 109.6 | — | — | — | 2 | 1.6 | 0.87 |
| cold | Hayasa after | 73.98 | 102.7 | — | — | — | 2 | 1.6 | 0.87 |
| history | Shiki | 108.25 | 895.3 | — | — | — | 10 | 3.41 | 4.93 |
| history | Hayasa before | 85.92 | 105.9 | — | — | — | 6 | 3.39 | 1.05 |
| history | Hayasa after | 83.29 | 98.2 | — | — | — | 5 | 3.39 | 1.05 |
| large | Shiki | 108.74 | 850.3 | — | — | — | 2 | 4.49 | 2.78 |
| large | Hayasa before | 99.07 | 102.5 | — | — | — | 2 | 4.61 | 0.92 |
| large | Hayasa after | 96.26 | 89.9 | — | — | — | 2 | 4.61 | 0.92 |

Cold uses the TypeScript scheduler file. History mounts eight Markdown responses in JS, TS, Python, SQL, CSS, HTML, JSON and Rust with up to 2,600 characters each. Large repeats scheduler source to 32,768 characters. Each scenario unmounts the preceding chat. The two series have different frame scheduling and should be compared within each table.

## Correctness

The browser checked text and selection in each run. A separate six-ID replay in live-verified.json compares final spans against a complete Hayasa render, including text, classes, colors and font styles. It also exercises theme switching, raw suffixes, copying, word wrap and literal markup. It covers TypeScript, Python, JSON, JSONC and the ts and py aliases. It does not establish universal color or performance parity.

The live renderer retains matching rows, writes text nodes and uses only validated styles. A pending reply can replace appended raw text before the next frame. If the worker stalls the raw text appears on that frame. Closing the fence flushes it immediately. No virtualization.

## Longer TypeScript stream

A TypeScript client module (29,592 UTF-8 bytes after normalization, 690 lines). Three trials per engine with the same software rendering settings as the six-run series. Each of 40 updates sent 1/40 of this input. See long16.json.

| Engine | Main | Total | Close | Live | FPS | Layouts | Page | Worker |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Shiki | 350.27 | 2612.5 | 802.2 | 0 | 60.0 | 43 | 6.26 | 2.77 |
| Hayasa before | 694.71 | 1872.3 | 30.2 | 39 | 59.49 | 82 | 6.65 | 1.05 |
| Hayasa after | 312.17 | 1711.5 | 8.4 | 39 | 60.0 | 53 | 4.56 | 1.05 |

## Interpretation

The live renderer used less main-thread time than its previous version. In the six-trial control Shiki won three pairs. The 0.63 ms difference between the medians is too small for a general performance claim. Default headless graphics showed uneven frame pacing. Its lower main-thread time coincided with fewer frames. The control used software rendering to separate this effect. Do not treat individual results as a guarantee across machines or inputs.

The optimized path is active for supported fences that start open. Closed history entries, diffs and other languages keep the existing renderer. The renderer does not execute submitted source or insert syntax HTML. There is no change to the npm package.

[Short stream](fixed16.json) · [Full replay](complete16.json) · [Long stream](long16.json) · [Correctness checks](live-verified.json)
