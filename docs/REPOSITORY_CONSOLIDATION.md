# Repository Consolidation Plan

## Current verified state

- Default branch `main`: `43d40e039e0cde87da08ccea3d8667896433907f`.
- Phase 02 branch: `workbench/phase-02-academy` at `bbdd3a9e350289dd52aa0e090614519940eef850`.
- PR #2 is an open Draft from Phase 02 to main.
- Phase 01 branch exists; PR #1 is closed and unmerged.
- Consolidation work branch: `maintenance/repository-consolidation`, created from the Phase 02 commit.

## Recommended consolidation strategy

Do not empty main or copy files manually. Phase 02 is the better integration base because it descends from the existing application and includes the Academy, syllabus parser, study workbench refinements, product roadmap and CI workflow. Bring it into main through a reviewed PR, preserving commit history where possible.

## Keep

- `mathnb/`: canonical Markdown document model, storage, assets, export and tests.
- `mathnb_marimo/`: marimo adapter and tests.
- `mathnb_web/`: local document service, Academy, syllabus parser, compute worker and tests.
- `web/`: React application, lockfile, editors, reader and tests.
- `demo/`: reproducible Euler and geometry examples; useful for learning and regression demonstrations.
- `docs/adr/`, `docs/ARCHITECTURE.md`, `docs/BASELINE.md`, `docs/LIBRARIES.md`, `docs/WORKBENCH.md`: architecture, provenance, licensing and operational knowledge.
- `patches/`, `THIRD_PARTY_NOTICES.md`, Docker files and test scripts: preserve until dependency/reference audit proves otherwise.
- `.github/workflows/`: CI is part of repository quality, not disposable clutter.

## Audit before removing

Inspect:
- `docs/FRONTEND.md` and old marimo fork preparation/start scripts.
- `scripts/prepare_fork.sh`, `scripts/start_fork.sh`, `patches/marimo-0.25.2.patch`.
- Duplicate or stale progress statements and dates in `docs/PROGRESS.md` and `docs/STATUS.md`.
- Legacy demo scripts and any references to a missing `upstream/` directory.
- Docker/deployment files and their actual CI coverage.

For every candidate, check imports, scripts, workflows, links, package manifests, test coverage, git history and whether it is required to reproduce a release. Prefer moving obsolete material to `docs/archive/` over deleting it when historical value remains.

## Merge acceptance criteria

1. Phase 02 functionality is present on the integration branch.
2. README commands match actual paths and prerequisites.
3. STATUS and PROGRESS are internally consistent and dated.
4. All core, web, adapter, Academy, frontend and build tests pass.
5. CI workflow is active and green on the integration branch.
6. No private course data, user books, API keys, generated caches or local environment files are committed.
7. The PR explains retained legacy components and any approved removals.

## Never do

- Do not force-push or rewrite main history.
- Do not delete remote branches before confirming unique commits are preserved.
- Do not mass-delete files based on directory names or perceived age.
- Do not claim a file is unused without a reference/build/test audit.
- Do not merge a PR without the user's explicit approval.
