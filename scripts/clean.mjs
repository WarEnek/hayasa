import { rmSync } from 'node:fs';

// Never let stale compiled modules leak into a release.
rmSync(new URL('../dist/', import.meta.url), { recursive: true, force: true });
