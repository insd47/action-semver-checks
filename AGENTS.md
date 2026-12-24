# Agent Instructions

Read these before making changes:

- [README.md](README.md): what the action checks and how workflows use it.
- [CONTRIBUTING.md](CONTRIBUTING.md): pull requests, title types, breaking changes, releases, and local checks.

Additional rules:

- Work on a branch and open a pull request. Never push to `main`, merge pull requests, or move tags; leave merging to
  the owner.
- Do not bump versions or edit released changelog sections; the release PR handles both. It also rebuilds `dist/`, so
  leave `dist/` out of your commits.
- Write branch commit messages in Korean using `type: 제목` with a noun-form subject. Write pull request titles in
  English, as they become the squash commit on `main` and the changelog entry.
- Run the local checks from CONTRIBUTING.md before opening or updating a pull request.
