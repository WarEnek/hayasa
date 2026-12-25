# Public release procedure

The staging workflow is disabled unless the repository variable HAYASA_STAGE_ENABLED equals true. No push, tag or pull request publishes a package. There is no direct publish step or stored npm token.

## One-time controls

1. Confirm the owner and scope, enable strong 2FA on npm and GitHub and restrict repository write access. Protect main, workflow edits, tags and the npm-stage environment with independent review where supported. Enable immutable GitHub releases. Keep staging disabled if the required protections are unavailable.
2. For the first release, verify the locally built archive against CI as described below, then use an authenticated maintainer account with 2FA to run `npm publish ./artifacts/hayasa.tgz --ignore-scripts --access public --registry=https://registry.npmjs.org/`. Verify the published integrity before configuring subsequent releases.
3. Configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) for WarEnek/hayasa, publish.yml, environment npm-stage. Grant stage only. Disallow token publishing, direct publishing and dist-tag changes. Require 2FA for maintainer approval.
4. Require successful Quality checks and review exact action revisions. Use GitHub-hosted runners. Set the enable variable only after reviewing and testing these controls.

## Release

1. Prepare a stable version change and changelog. Run `pnpm benchmark:release` before finalizing the release commit. This refreshes the comparison lockfile against npm latest, reruns both Hayasa profiles and 12 peers plus the published control, records browser bundle sizes and catalog counts, and regenerates README.md, the site.json, start.json and middle.json snapshots in benchmarks/compare, and the Pages build. Review the dependency diff, ranks and raw samples. Include the README, all three snapshots and both benchmark package files with the release. Run `pnpm benchmark:check` to check the build locally without another timing run. Development versions are rejected by the stage job.
   On a busy machine, dispatch Quality on a release preparation branch with the refresh_benchmarks input enabled. Download the benchmarks artifact, review its package pins and generated files, then run pnpm benchmark:check against a clean local build. The workflow never pushes changes or publishes a package.
2. Run Quality. The build job checks the archive, installs it offline and compares two clean builds byte for byte. The test job audits dependencies, runs tests and exercises large inputs. Both use read-only repository permissions.
3. Build artifacts/hayasa.tgz from the exact commit. Compare its SHA-256 with the Quality job summary and inspect the file list and diff against the prior release locally. Do not upload private code to third-party diff services.
4. Manually dispatch Stage public npm release on the same main commit with the reviewed digest. It repeats the gates and verifies the expected checksum, name, registry, version and access. Only the staging job gets OIDC permissions. It downloads the archive without checking out or executing the project.
5. The read-only comparison job verifies the reviewed snapshot against the two packaged eight-language renderers and current npm tags. It repeats the comparison and archives both sets of samples. Fix stale inputs or failed measurements before staging. Review warnings for lost positions or cost increases of at least 5%. CI timings vary by host and never rewrite the approved archive.
6. Check the staged package in npm and approve manually with 2FA only after review. Verify public visibility and integrity without credentials. Reject unexpected changes. If compromise is suspected, disable staging, revoke access and investigate before preparing a new reviewed version.
7. After npm approval publish the reviewed matching Pages build using the procedure in [site/README.md](site/README.md).

## Local checks

Run `pnpm run verify` and `pnpm run stress`. Repeat `pnpm run build` and `pnpm run check:pack` from a clean checkout and compare the tarball hashes. Inspect the archive with `npm pack --dry-run --ignore-scripts --json`. The CI digest for the reviewed main commit is the one to approve.

## Release files

GitHub and npm share the root README.md. Keep the full guide in this file and publish a new patch version for npm to pick up changes. Keep the brand SVG in Git and the offline demo only. The npm overview loads the image from GitHub.

Distribute LICENSE and NOTICE.md alongside standalone scripts. The offline demo and npm archive carry the notices themselves. Include the approved package digest and version in the release description. Never attach the unreviewed working tree or local credentials.
