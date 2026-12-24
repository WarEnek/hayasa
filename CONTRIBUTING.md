# Contributing to Hayasa

Use synthetic examples and report vulnerabilities through [SECURITY.md](SECURITY.md).

TypeScript 7 compiles the package and checks consumer types. The build scripts that transform syntax trees and trace declarations use the JavaScript compiler API from `@typescript/typescript6`. Neither compiler ships with Hayasa.

## Reproduce a problem

Use Node 26 and the pnpm version in package.json. Run `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm run demo`. Open artifacts/hayasa-demo.html. Reduce the example until removing another line would hide the issue. Include the version, source, language, theme, expected output and actual result. Check both themes.

## Change a language

1. Check [the catalog](src/languages.json) for the canonical ID and aliases. Base presets live in lib/lang. Extended keywords and delimiters start in src/rules.ts.
2. Correct token classification before changing color rules. Use src/paint-rules.ts for context-specific foreground differences. Check embedded code and incomplete input. If a rule needs adjacent rows, check the streaming list in src/engine.ts.
3. Add a focused regression test. Verify source recovery, offsets, empty rows and Unicode. Document confusing behavior and validate unsupported inputs at the API boundary.
4. Run `pnpm run verify`, `pnpm run stress` and `pnpm audit --audit-level moderate`. Verification installs the archive offline, runs the README example and exercises all 235 language entries. Regenerate palettes with `pnpm palettes` after a reviewed theme change.

## Review

Keep the public API small. Reuse an existing entry point if it covers the use case. Show the effect on relevant imports with `pnpm run check:size`. Explain size or memory increases. Document replacements before removing a deprecated API in a later major release.

## Release notes

Update the first heading in CHANGELOG.md and the archive filename in README.md when changing the version. Document user-visible effects and migration steps. Follow [the release procedure](RELEASING.md). Build and release tools must stay out of runtime dependencies.
