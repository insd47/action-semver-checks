# Contributing

Action Semver Checks is a TypeScript GitHub Action. `main` is protected, so all changes go through pull requests.

## Pull requests

- Open a pull request against `main`. It can be merged once `Check`, `Run`, and `Title` pass and the branch is up to
  date with `main`.
- Pull requests are squash-merged. Keep the suggested commit title when merging (`<PR title> (#N)`); it becomes the
  commit on `main` and the changelog entry.
- Commits inside a branch are free-form. Only the pull request title is kept.
- The action runs from `dist/`, bundled from `src/` with ncc. There is no need to commit `dist/`; the release PR
  rebuilds it from source, whatever was committed.

## Pull request titles

Titles follow [Conventional Commits](https://www.conventionalcommits.org/) with an English subject, lowercase and
imperative: `type: subject` or `type(scope): subject`. The `Title` check enforces this format.

Release versions are determined from PR titles: `fix` bumps patch, `feat` bumps minor, and `!` (e.g., `feat!:`) bumps
major.

## Breaking changes

Mark a breaking change with `!` in the title. `Check` runs this action on itself and fails when `action.yml` breaks
compatibility with the base branch but the title has no `!`.

> This check only inspects declared inputs, outputs, and runtime in `action.yml`. It cannot detect behavioral changes
> when metadata is unchanged, so mark those manually with `!`.

## Releases

Releases are automated with [Release Please](https://github.com/googleapis/release-please) in
`.github/workflows/release.yml`.

1. When a PR that triggers a release (such as `feat` or `fix`) is merged, Release Please opens or updates a release PR
   (`chore: release vX.Y.Z`) with the next version and changelog.
2. Every push to `main` merges `main` into the open release PR, so it never falls behind. The `Bundle` check on the
   release PR then builds `dist/` and commits it to the PR whenever the committed bundle is out of date.
3. Merging the release PR creates the `vX.Y.Z` tag and GitHub release, and updates the major tag (such as `v1`) to point
   to it.

Do not bump versions or edit released changelog sections manually.

> `main` carries the `dist/` of the latest release, not of its current source. Use a release tag such as `@v1`, never
> `@main`.

Release PRs are created, and their bundle pushed, using the `RELEASE_PLEASE_TOKEN` secret (a fine-grained personal
access token limited to this repository with read and write access to Contents and Pull requests), because PRs and
commits created with the default `GITHUB_TOKEN` do not trigger workflow checks. Renew this token before it expires, or
the `Release PR` and `Bundle` jobs will fail.

## Local checks

```sh
pnpm install
pnpm check
pnpm build
```

## Style

- Write documentation, comments, error messages, workflow labels, and PR titles in English.
- Keep pure logic in separate, unit-tested modules; `src/main.ts` should only wire up inputs, call those modules, and
  set outputs.
