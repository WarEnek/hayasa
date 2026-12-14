# Private release procedure

The local candidate must stay private. The staging workflow is disabled unless the repository variable HAYASA_STAGE_ENABLED equals true. No push, tag or pull request publishes a package. There is no direct publish step or stored npm token.

## One-time controls

1. Confirm the owner and private npm plan, enable strong 2FA on npm and GitHub and restrict repository write access. Protect main, workflow edits, tags and the npm-stage environment with independent review where supported. Enable immutable GitHub releases. Keep staging disabled if the required protections are unavailable.
2. Establish the restricted package and verify its visibility separately. Do not bootstrap a confidential name with staging. [npm documents a public placeholder for new staged packages](https://docs.npmjs.com/staged-publishing/).
3. Configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) for WarEnek/hayasa, publish.yml, environment npm-stage. Grant stage only. Disallow token publishing, direct publishing and dist-tag changes. Require 2FA for maintainer approval. Private repositories do not generate npm provenance.
4. Require successful Quality checks and review exact action revisions. Use GitHub-hosted runners. Set the enable variable only after reviewing and testing these controls.

## Release

1. Review a stable version change and changelog on main. Development versions are rejected by the stage job.
2. Run Quality. The build job checks the archive, installs it offline and compares two clean builds byte for byte. The test job audits dependencies, runs tests and exercises large inputs. Both use read-only repository permissions.
3. Download the private artifact. Verify its SHA-256 independently and inspect the file list and diff against the prior release locally. Do not upload private code to third-party diff services.
4. Manually dispatch Stage private npm release on the same main commit with the reviewed digest. It repeats the gates and verifies the expected checksum, name, registry, version and access. Only the staging job gets OIDC permissions. It downloads the archive without checking out or executing the project.
5. Check the staged package in npm and approve manually with 2FA only after review. Verify restricted visibility and integrity from an authorized account. Reject unexpected changes. If compromise is suspected, disable staging, revoke access and investigate before preparing a new reviewed version.
