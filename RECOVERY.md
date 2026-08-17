# Recovery Build Baseline

This document defines the first maintenance checkpoint after the repository was
archived. It does not restart releases or transfer ownership.

## Supported Baseline

- Node.js 18.20.8
- Corepack with the vendored Yarn 3.2.4 release
- Python 3.11 for the repository's existing `node-gyp` version
- macOS 14 and Ubuntu 22.04 build runners
- Immutable dependency installation from the committed `yarn.lock`
- Explicit Cairo, Pango, JPEG, GIF, SVG, and `pkg-config` build dependencies
  for the native `canvas` module

Run the same checks locally:

```bash
corepack enable
yarn verify:recovery
yarn install --immutable
yarn build
```

Apple Silicon does not have a published `canvas@2.11.2` binary for the pinned
Node.js ABI, so macOS builds compile it from source. Install the same native
libraries used by CI before running `yarn install`.

The root application uses ESM-only `got@13`, while `@electron/get@2.0.3`
requires CommonJS-compatible `got@11`. A scoped resolution keeps those
dependency trees separate instead of applying a global downgrade.

The Angular project keeps `strict` and `strictTemplates` enabled but mirrors
the root and Electron `skipLibCheck` setting. This avoids compiling the
dependency-only `got@11` declaration graph with the legacy TypeScript 4.9
toolchain without weakening checks on application source.

## Production Asset Boundary

The recovery build does not publish artifacts and does not require:

- the original S3 bucket or AWS credentials;
- Apple signing identities, Apple ID credentials, or notarization credentials;
- analytics, user data, domains, or production service accounts.

`CSC_IDENTITY_AUTO_DISCOVERY=false` prevents CI from searching for a signing
identity. Publishing and notarization remain owner-approved release operations
and are intentionally outside the pull-request build.

## Next Checkpoints

1. Reproduce the build on both configured runners.
2. Classify the six open dependency pull requests against that baseline.
3. Add focused tests for file import, Electron IPC, and external URL handling.
4. Prepare a release candidate using newly isolated test assets.

Historical authorship, Stars, releases, and branding remain attributed to the
original project and contributors.
