# Hayasa security

Report suspected vulnerabilities privately to the repository owner. Include the package version, affected entry point, runtime, impact and a minimal synthetic example. Keep credentials and customer source code out of reports.

## Trust boundaries

- Render code as text nodes. Never interpolate raw source or error text into HTML. The legacy HTML API escapes token text, classes and attribute values. Both the AST and HTML paths restrict extra span properties to data and ARIA attributes plus a small set of inert attributes. Event handlers and URL attributes are discarded. This intentionally changes unsupported custom hook output.
- Treat custom lexers, token arrays, hooks, CSS declarations, classes and data attributes as trusted application code. Hooks can execute JavaScript. CSS and application-specific data attributes can trigger behavior in the consuming page. Hayasa is not an HTML or CSS sanitizer.
- Use the guard entry with a dedicated worker for untrusted input. It validates the request before copying, checks the response palette and run boundaries, and terminates the worker. The worker independently checks input limits. Rendering falls back to plain text for rejected requests. Bound caller concurrency and apply upload limits before decoding large files.
- The synchronous APIs have no universal CPU or memory bound. Some rules scan entire lines, and embedded blocks require buffering. A worker timeout cannot guarantee a hard memory ceiling. Use a constrained subprocess for server-side processing. Packets do not authenticate the source. Bind each result to the exact original request.
- The project installs locked dependencies with scripts disabled, a three-day minimum release age and a ban on exotic subdependencies. Review lockfile changes, action hashes and development tools before accepting updates. An empty advisory report cannot prove code safety.

## Review coverage

Checks cover HTML text escaping, hook property handling, malformed packets, UTF-16 boundaries, empty and incomplete input, CRLF, custom scanner progress and oversized requests. The archive test generates 50 deterministic mixed inputs per language in an isolated process. Stress cases measure packet creation separately from UI rendering. These checks do not prove linear runtime for every regex or semantic equivalence to other highlighters.
