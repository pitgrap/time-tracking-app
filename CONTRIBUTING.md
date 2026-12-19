# Contributing

## Requirements

- Node.js 24 or 26
- pnpm 11 (the exact version is pinned in the `packageManager` field of `package.json`; Corepack picks it up automatically)

## Setup

```
pnpm install
pnpm start
```

## Checks

CI (`.github/workflows/build.yml`) runs these on every PR and push to `main` (lint, test, build). Run them locally before opening a PR:

```
pnpm build   # type check + production build
pnpm test    # Vitest, tests live next to the code as *.test.ts(x)
pnpm lint    # ESLint incl. Prettier (line width from .editorconfig)
```

## Making changes

1. Branch off `main`, using a prefix that matches the change, e.g. `fix/...`, `docs/...`, `chore/...`.
2. Keep one logical change per commit.
3. Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and PR titles, e.g. `fix: stop recording tracking on days off` or `chore(deps): update semver 7.8.5 → 7.8.6 (GHSA-rfgr-cjwv-66j6)`.
4. Add or update tests for new logic and bug fixes.
5. All user-facing text goes through i18n: add keys to both `src/i18n/en.json` and `src/i18n/de.json`.
6. Add a line to the `# Unreleased` section at the top of `CHANGELOG.md` for every user-facing change and dependency update (`Fixed:`, `Added:`, `Improved:`, `Updated ...`). Create the section if it doesn't exist.
7. Update `README.md` if setup or features change.
8. Open a PR against `main`. PRs are merged with a merge commit.

## Dependencies

- Dependabot opens weekly PRs for GitHub Actions (`.github/dependabot.yml`).
- Update npm dependencies with `pnpm update -r && pnpm dedupe`, and check `pnpm audit`. Fix known CVEs with the smallest possible change (update the package or its parent first, add an override only as a last resort).

## Releasing

Merging to `main` does not deploy. The app is deployed to GitHub Pages only by a release, which is a manual run of the
`Release` workflow (`.github/workflows/release.yml`):

1. Make sure `# Unreleased` in `CHANGELOG.md` lists all changes (the release fails if the section is missing or empty).
2. Run the workflow from `main` (Actions → Release → Run workflow, or `gh workflow run release.yml -f bump=patch`) and choose `patch`, `minor` or `major`.

The workflow runs the build checks, bumps `version` in `package.json`, renames `# Unreleased` in `CHANGELOG.md` to the new
version and pushes the commit `chore(release): bump version to X.Y.Z and update changelog` to `main`. Then it creates the
tag (the plain version without a `v` prefix, e.g. `0.14.1`) and the GitHub release with generated notes, and deploys the
app. The version shown in the app footer links to the release with that tag.

Do not bump the version by hand.

### One-time setup

`main` is protected (PR and the `build` check are required), so the workflow pushes with a token of the GitHub App
`pitgrap-release-bot` (permission `Contents: read & write`), which is a bypass actor in the ruleset of `main`. It needs the
repository variable `RELEASE_APP_ID` and the secret `RELEASE_APP_PRIVATE_KEY`. GitHub Pages must use the source
"GitHub Actions" (Settings → Pages).
