# Contributing to vista

Same rules in every Insurance repo (atlas, vista, quant). The checks live in
`scripts/repo/` and run in the git hooks (`.githooks/`) and in CI.

## Branches

| Branch | What | Who merges |
|---|---|---|
| `master` | production. Tag `vX.Y.Z` on it | Maintainers, MR from `stage` (or `hotfix/*`) |
| `stage` | pre-production / QA. Tag `X.Y.Z-rc.N` | Maintainers, MR from `develop` |
| `develop` | **default**, next release | Maintainers, MR from work branches |
| `base/<area>` | long feature that needs many MRs | Maintainers |
| `feature/<area>/<desc>` | new work | from `develop` (or `base/<area>`) |
| `bugfix/<area>/<desc>` | fix on develop | from `develop` |
| `hotfix/<area>/<desc>` | urgent prod fix | from `master`, MR to `master` **and** `develop` |
| `debug/<area>/<desc>` | experiments, never merged | — |

- Nobody pushes to `master`, `stage`, `develop` directly. Every change is a Merge Request.
- Names: lowercase kebab-case, max 60 chars, e.g. `feature/auth/otp-login`.
- `<area>` is one word for the part of the app: `auth`, `policy`, `claims`, `ui`, `ci`, `docs` …
- MRs merge only when the pipeline is green and all threads are resolved.
- Flow: `feature/*` → `develop` → `stage` → `master`.

## Commits

One line, then footers. The hook writes the footers and the `#N` for you.

```
feat: vista-auth-add-otp-login #12

Assist-Level: 25
Assist-Mode: manual
```

- Format: `type: vista-<area>-<kebab-words> #<issue>` (max 100 chars, at least 2 words after the area).
- Types: `feat fix refactor perf test docs style build ci chore deps security revert`. `feat!:` = breaking (add a `BREAKING CHANGE: …` footer).
- No body text: explain in the issue.
- **Small commits.** One logical change per commit, and at least one commit per 2 changed files in an MR (10 files → 5 or more commits). Do not mix a feature, its tests and its docs in one commit.
- **One issue per change.** Leave out `#N` and the hook opens the issue on GitLab (needs `INSURANCE_GITLAB_TOKEN`).
  CI then comments the commit link on the issue, adds labels and closes it when the commit reaches `develop`.
- **No AI tool names** anywhere: commit message, branch name, author name. No `Co-Authored-By` lines.

## AI use (Assist-Level)

Using AI tools is fine. We record **how much**, honestly, on every commit:

| Assist-Level | Meaning |
|---|---|
| `0` | I wrote it all |
| `25` | AI helped a little (completions, small snippets) |
| `50` | about half was AI |
| `75` | AI wrote most of it; I reviewed and fixed |
| `100` | AI wrote it all |

- In a terminal the hook asks you. From an IDE (no terminal): `ASSIST_LEVEL=25 git commit …` or add the footer line yourself.
- If a coding agent runs `git commit`, the hook sets `Assist-Mode: agent` automatically.
- Report per developer: `python3 scripts/repo/assist_report.py` (or `--since 2026-11-01`).
  CI updates the issue **"Assist report"** on every push to `develop`, and each commit's issue gets an `assist::<level>` label.

## Hooks (pre-commit)

`sh scripts/repo/setup.sh` installs [pre-commit](https://pre-commit.com) and its hooks
(config: `.pre-commit-config.yaml`). Run everything by hand: `pre-commit run --all-files`.

| Stage | Checks |
|---|---|
| pre-commit | YAML / JSON / TOML valid, end of file, trailing spaces, LF, merge markers, big files, private keys, not on a protected branch, branch name, **no inline suppressions** (`noqa`, `type: ignore`, `nosec`, `eslint-disable`, `@ts-ignore` …), no secrets / real `.env` files, + language hooks (Python: `ruff --ignore-noqa`, `ruff format`, `bandit`) |
| commit-msg | format, AI names, Assist footers, opens the issue |
| pre-push | branch / tag name, every new commit again |

## CI enforces the hooks

Skipping hooks does not help: `--no-verify`, `SKIP=...`, or deleting `.git/hooks` only
moves the failure to CI.

- A pipeline runs on **every push of a work branch**, before any MR exists, then on the MR.
- `pre-commit` job: checks out **each new commit, one by one**, and re-runs all pre-commit hooks on
  what that commit changed. One bad commit = red pipeline, even if a later commit fixes it.
  Fix it by rewriting the commit (`git rebase -i develop`, `edit`), not with a new commit.
- `commit-messages` job: every new commit's message, `#N`, `Assist-Level` footer, no AI names.
- `kit-guard` job: only **Maintainers** may change hook, lint and CI files
  (`.pre-commit-config.yaml`, `scripts/repo/`, `.gitlab/`, `ruff.toml`, eslint / prettier / tsconfig …).
- The pipeline itself lives in `insurance/repo-kit` (`pipeline.yml`) and runs the checks from
  there, so a branch cannot change what CI checks.
- A red pipeline cannot be merged.

## Releases

- `develop` → MR → `stage`: CI tags the next candidate `X.Y.Z-rc.N`.
- `stage` → MR → `master`: CI tags the release `vX.Y.Z`.
- Nobody tags by hand. The `release-tag` job reads the commit types since the last
  `vX.Y.Z`: a breaking change (`feat!:`) bumps MAJOR (MINOR while MAJOR is 0), `feat`
  bumps MINOR, anything else bumps PATCH. The GitLab release lists the commits by type.
- Each tag builds the image `<app>:<tag>` in Nexus; a release also moves `<app>:latest`.
