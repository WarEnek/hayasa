# Replacing Shiki with Hayasa in the Ardor chat

The chat inside ardor.cloud renders streamed source code. We replaced Shiki with Hayasa in Agent Chat and replayed the same TypeScript, Python, JSON and SQL examples on the ARD-4102 feature stage. The integration uses Hayasa 0.3.1.

| Language | Shiki median (ms) | Hayasa 0.3.1 median (ms) |
| --- | --- | --- |
| TypeScript | 329.41 | 14.29 |
| Python | 233.72 | 18.41 |
| JSON | 33.58 | 16.93 |
| SQL | 216.76 | Highlighted before closing, 20/20 |

Each latency starts when the final stream batch arrives and ends at the first Chrome Paint of the ready highlighted block. There were 20 repeats per language per engine. SQL had already painted before the final batch with Hayasa. The same 16 source partitions and nominal 30 ms gaps were replayed in each configuration.

| Metric | Shiki | Hayasa 0.3.1 |
| --- | --- | --- |
| Main-thread TaskDuration across 80 replays | 17.41 s | 9.37 s |
| Worker and static JS dependencies, individually gzip compressed | 1,730,975 bytes | 80,376 bytes |

Main-thread time includes UI work and instrumentation. Phases were sequential, so browser scheduling and background activity can affect the comparison. Bundle sizes describe built files, not transferred bytes on a clean cold network load. Cache behavior changes actual transfers.

An earlier build also reduced the median time from page navigation to all eight saved code blocks being highlighted from 7.98 s to 6.57 s over five runs per engine. The intervals overlapped. This is a feature-stage observation, not a guarantee that every chat loads 1.21 times faster.

Color and token-class comparison found zero differences across the eight tested saved blocks, covering 1,558 non-newline characters. This establishes parity for these examples. It does not establish parity for every input in every supported language.

- [Agent Chat integration and measurement notes](https://github.com/Ardor-Cerebrum/agent-chat-app/pull/56)
- [Public Hayasa regression tests](https://github.com/WarEnek/hayasa/blob/v0.3.1/test/syntax-parity.test.ts)
- [Hayasa 0.3.1 release](https://github.com/WarEnek/hayasa/releases/tag/v0.3.1)
- [Ardor](https://ardor.cloud/)
