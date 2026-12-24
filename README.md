# Action Semver Checks

Compares an action's `action.yml` against its latest release to detect breaking changes. Intended for pull request checks in GitHub Action repositories.

> Only declared inputs, outputs, and runtime are checked. Behavioral changes without a metadata change are not detected.

## Usage

```yaml
semver:
  runs-on: ubuntu-latest
  steps:
    # Fetch full history so release tags are available.
    - uses: actions/checkout@v7
      with:
        fetch-depth: 0

    - uses: insd47/action-semver-checks@v1
      id: semver

    # Handle the result in your workflow (e.g., fail on major changes).
    - if: steps.semver.outputs.bump == 'major'
      run: exit 1
```

## Inputs

| Name   | Description                                                                      |
| ------ | -------------------------------------------------------------------------------- |
| `base` | Git ref to compare against. Defaults to the latest `vX.Y.Z` tag merged into HEAD |
| `path` | Path to the action metadata file. Defaults to `action.yml`                       |

## Outputs

| Name      | Description                                                           |
| --------- | --------------------------------------------------------------------- |
| `bump`    | Minimum semver bump required (`major`, `minor`, or `none`)            |
| `changes` | JSON array of detected changes, each with `kind`, `name`, and `level` |

## Changes

| `kind`           | Change                                                                             | `level` |
| ---------------- | ---------------------------------------------------------------------------------- | ------- |
| `input-removed`  | An input was removed or renamed                                                    | `major` |
| `input-required` | A required input without a default was added, or an existing input became required | `major` |
| `input-default`  | An input's default value was changed, added, or removed                            | `major` |
| `output-removed` | An output was removed or renamed                                                   | `major` |
| `runtime`        | `runs.using` was changed                                                           | `major` |
| `input-added`    | An optional input (or a required input with a default) was added                   | `minor` |
| `output-added`   | An output was added                                                                | `minor` |

## Requirements and behavior

- This action does not fail on changes. It emits warnings on `action.yml` for `major` changes and exposes the result via outputs so your workflow can decide whether to fail.
- When `base` is omitted, only `vX.Y.Z` tags are considered; floating major tags (like `v1`) and prerelease tags are skipped.
- If no matching tag exists, the action assumes an initial release and reports no changes. In a shallow clone, it fails with an error since tags may be missing.
- Values that the runner interprets identically (such as `default: true` and `default: 'true'`) are treated as equal.
- Although the runner does not enforce `required`, adding a required input without a default is still reported as `major` since the action expects it.
- To allow a specific breaking change (such as a default or runtime change) without a major bump, filter that `kind` out of `changes`.

## License

[MIT](LICENSE)
