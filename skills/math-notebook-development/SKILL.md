---
name: math-notebook-development
description: Maintain, consolidate, design, implement, test, and document the Math Notebook local-first mathematics learning and research workbench. Use when working in Curiosorium/math-notebook, including UI/UX, Academy, AI providers, curriculum generation, LaTeX, Jupyter/marimo, textbook reading, assignments, storage, testing, and repository maintenance.
---

# Math Notebook Development Skill

## Mission

Develop **Math Notebook** into a local-first, integrated mathematics learning and research environment for the user's 2027–2028 Yau College Student Mathematics Contest preparation, especially Applied Mathematics and Computational Mathematics.

The product must support a continuous learning loop:

1. User imports a contest syllabus and recommended bibliography.
2. The system helps plan a long-term curriculum and daily lessons.
3. The student studies concepts with textbook page/section guidance.
4. The student reads English mathematics texts with contextual explanations.
5. The student writes concise, structured notes and mathematical proofs.
6. The student performs numerical experiments in Python.
7. The student submits handwritten, LaTeX, and code assignments.
8. AI reviews work, explains errors, and suggests revisions.
9. Results, notes, code, and review history are retained locally.
10. Progress informs spaced review, mock examinations, and future study plans.

AI is a tutor, reviewer, and research assistant—not a replacement for the student's mathematical reasoning.

## User's confirmed architecture decisions

- **AI:** Multi-provider. Support multiple vendors and OpenAI-compatible endpoints behind one backend interface. Users choose models by task.
- **Computation:** Hybrid. Retain marimo for reactive, lightweight teaching and interactive demonstrations; add Jupyter/JupyterLab for persistent, multi-cell scientific computing.
- **LaTeX:** Both. Build a structured beginner-to-advanced LaTeX learning course and a professional mathematical document editor/compiler.
- **Storage:** Local-first, Markdown-oriented, Obsidian-friendly. User documents and learning records remain in a user-selected local project directory. Do not silently move private files to a cloud database.
- **Existing product:** Preserve the three-column study workbench concept: left mathematics notes, center daily lesson/assignment, right AI tutor/textbook context.
- **API keys:** Never ask the user to paste secrets into chat, source code, frontend, Markdown, Git commits, screenshots, or logs. Use OS keychain or protected environment-based secret storage.

## Repository baseline and current progress

The active development baseline is branch `workbench/phase-02-academy` at commit `bbdd3a9e350289dd52aa0e090614519940eef850`. At the time this skill was authored:

- `main` was at `43d40e039e0cde87da08ccea3d8667896433907f` and did not yet contain the full Phase 02 Academy work.
- PR #2, “Phase 02: Markdown-backed Academy and daily curriculum”, was open as a Draft against main.
- PR #1 was closed and unmerged.
- A consolidation working branch was created from the Phase 02 commit: `maintenance/repository-consolidation`.
- Do not assume these refs remain current. Always inspect branches, PRs, commit SHAs, and CI before acting.

### Existing implemented foundation (verify against source before claiming)

Core document system:
- Markdown notebook is the authoritative document body and block order.
- Stable-ID blocks support text, code, ink, diagrams, textbook references, and images.
- Sidecar assets store original handwriting, diagrams, images, and imported books.
- Atomic saves, revision/hash conflict checks, snapshots, restore, ZIP backup, offline HTML and PDF/print export.
- Unknown block types are preserved rather than silently discarded.
- Local document server can save/edit without starting a compute kernel.

Editors and reading:
- React + TypeScript + Vite frontend.
- Markdown/GFM and KaTeX rendering.
- Pointer Events handwriting editor with pressure fallback, stroke erasing, lasso/selection.
- Diagram editor with points, lines, arrows, free curves, text/LaTeX labels and node binding.
- PDF.js and epub.js reading with saved page/CFI positions and excerpts.
- The actual iPad/Apple Pencil hardware path still needs physical-device validation.

Computation:
- marimo adapter and on-demand worker exist.
- Current execution is request-scoped: a worker runs and exits; it is not a persistent Jupyter kernel.
- A project-level single-compute constraint and execution limits exist.
- This is not a secure sandbox for untrusted code. Do not expose arbitrary Python execution to public visitors.

Academy and learning:
- Markdown-backed course and daily-unit storage exists under the selected project directory's `.mathnb/academy/courses/`.
- Course metadata includes goals, level, target date, weekly hours, books and daily units.
- Deterministic syllabus text parsing and selectable-text PDF syllabus import exist.
- Daily lesson records can hold topics, reading, assignment, status and notes.
- Three-column study workbench has note editing/preview, course/day/assignment context, day-specific handwriting identity, collapsible PDF/EPUB reading area and AI context placeholders.
- AI sending is not implemented; no real AI response should be fabricated.
- AI curriculum generation, verified textbook page matching, AI grading, OCR and assignment submission lifecycle are not yet complete.

### Repository hygiene warning

The repository contains legacy documentation and a demo surface as well as the active workbench. Some items that look old may still be required for reproducible tests, licensing, marimo compatibility, or migration. Do not delete based on names, age, or visual appearance alone.

## Product architecture target

### A. Frontend
Keep React + TypeScript + Vite unless a measured reason justifies change. Maintain responsive desktop/tablet/mobile behavior and the three-column study workbench. Use accessible controls, keyboard shortcuts, clear save state, and explicit unsaved/conflict states.

### B. Python backend
Retain the existing Python document service and its local-first storage contract. Add modular services rather than coupling provider calls to route handlers or UI components.

Suggested future modules:
- `mathnb_web/ai/`: gateway, provider registry, routing, context, prompt templates, schemas, conversation persistence, secret references.
- `mathnb_web/compute/`: backend interface, registry, Jupyter adapter, marimo adapter, session lifecycle and execution policy.
- `mathnb_web/latex/`: project compiler integration, compile diagnostics, template registry and build artifact handling.
- `mathnb_web/reading/`: document indexing, page/section metadata, retrieval and citation anchors.
- `mathnb_web/assignments/`: assignment definitions, immutable submissions, review records and revision history.

These are target boundaries, not a mandate to create empty packages prematurely.

### C. Multi-provider AI
Use a provider abstraction and a provider registry. Evaluate LiteLLM SDK as an adapter layer, but do not make the application depend on a running LiteLLM Proxy unless multi-user operations later justify it.

Required concepts:
- Provider configuration: provider ID, display name, endpoint type, base URL where applicable, model catalogue, capability declarations, enabled state.
- Secret references: store key material outside the repository and frontend; configuration files may store only a secret reference.
- Task routing: `general_chat`, `lesson_generation`, `textbook_analysis`, `proof_review`, `code_review`, `vision_review`.
- Per-task primary model and optional fallback.
- Timeouts, bounded retries, provider-specific error normalization, streaming cancellation and usage accounting.
- Explicit model capability checks (vision, tool calling, structured output, context window); never assume all providers support the same features.
- Never silently downgrade to a materially weaker model without recording and surfacing the fallback.
- Mock providers must allow the whole application and test suite to work without a real API key.

### D. AI Mathematics Tutor
Separate teaching role from task:
- Roles: mathematics professor, teaching assistant, research assistant, computational scientist, mathematical editor.
- Tasks: explain concept, derive formula, prove theorem, generate lesson, generate assignment, review solution, analyze code, summarize reading.
- Context scopes: none, current day, current course, user-selected sources.
- Show the user which sources are being sent.
- Store conversations as separate local records with timestamps, model/provider identifiers, context-source references and prompt/schema versions.
- AI-generated curriculum must be a draft until user reviews and accepts it.
- Model outputs must be validated against versioned schemas before writing course files.
- Cite imported source locations; do not invent textbook page numbers, theorem numbers, paper metadata or syllabus topics.

### E. Hybrid computational laboratory
- marimo: reactive lessons, compact demonstrations, shareable Python scripts and interactive teaching.
- Jupyter: persistent kernel, multi-cell workflows, exploratory numerical experiments, plots and `.ipynb` artifacts.
- A common frontend/backend session contract may unify start/status/execute/interrupt/restart/shutdown, but do not pretend the two engines have identical semantics.
- Keep notebooks and scripts as separate native formats; do not force lossy conversion.
- Execution requires explicit user action. Apply time, memory, output and filesystem limits.
- Bind each session to an authorized project/workspace. Never accept arbitrary filesystem paths from the browser.
- Before any LAN/remote exposure, add authentication, TLS/reverse-proxy guidance and stronger isolation. The current local execution model is not a public multi-tenant sandbox.

### F. LaTeX
Two connected but distinct experiences:
1. Learning Studio: progressive lessons, syntax explanations, examples, exercises and learner progress.
2. Professional Editor: source editor, live math preview, full document compile, diagnostics, templates, bibliography and PDF output.
- Keep KaTeX for in-browser math rendering; it is not a full LaTeX compiler.
- Evaluate CodeMirror 6 for source editing and Tectonic or TeX Live for compilation.
- Validate Chinese/CJK fonts, Unicode, bibliography, common mathematics packages and reproducible offline compilation.
- The `.tex` source is authoritative; PDF is a generated artifact.

### G. Local-first data model
- Keep user-owned content in the selected project directory.
- Use Markdown for human-readable notes and course material; use JSON sidecars for structured immutable assets where appropriate.
- Preserve stable IDs and migration compatibility.
- AI output, feedback, submissions and revisions must be stored as separate records; never overwrite original student work.
- Keep provider secrets out of project content and backups.
- Any cloud request must be explicit and limited to selected context.
- Provide export/backup/restore and verify that a backup can be restored.

## Development phases

### Phase 00 — Repository consolidation
- Audit all branches, PRs, tags, workflows, dependencies, entry points and file references.
- Compare main with Phase 01 and Phase 02.
- Bring the verified Phase 02 implementation into main through a reviewed PR.
- Preserve useful demos, tests, license notices, architecture decisions and migration scripts.
- Identify obsolete or duplicated files using import/reference/test/build checks before removal.
- Update README, STATUS, PROGRESS and roadmap so they agree.
- Do not delete historical branches or PRs until their unique commits are preserved and the owner approves branch cleanup.

### Phase 03 — AI Gateway and Tutor foundation
- Provider abstraction and registry.
- Secure secret storage interface.
- Task-based model router and explicit fallback.
- Streaming chat and cancellation.
- Context manager and local conversation history.
- Tutor roles/task prompts and versioned schemas.
- AI curriculum generator with draft/review/accept flow.
- Frontend provider settings, connection test, model selector, tutor panel and curriculum review UI.
- Mock-provider tests; live provider tests are opt-in and never require committing keys.

### Phase 04 — LaTeX Learning Studio + Editor
- Structured course from basics to mathematical writing.
- Source editor, KaTeX preview, full TeX compile and diagnostics.
- Math templates, theorem/proof environments, references and bibliography.
- PDF output and source-first storage.

### Phase 05 — Hybrid Computational Laboratory
- Jupyter persistent kernels and notebook lifecycle.
- marimo reactive lessons and existing worker integration.
- Unified session UI with explicit engine choice.
- Safe local execution limits and artifact storage.
- Reproducible environments and per-course experiment records.

### Phase 06 — Reading Room
- PDF/EPUB indexing and source anchors.
- English mathematical terminology support.
- Selected passage explanation with surrounding context.
- Theorem/proof structure analysis.
- Verified page/section mapping and citations.
- Never claim exact pages when extraction/layout cannot support them.

### Phase 07 — Assignment and Review
- Assignment definitions and immutable submissions.
- Handwriting, LaTeX and code submission formats.
- Vision-capable review only when selected model supports it.
- Separate mathematical correctness, proof logic, calculation, code and numerical validation feedback.
- Student revision/resubmission and review history.
- AI suggestions must not overwrite the original answer.

### Phase 08 — Competition preparation
- Official syllabus versioning by contest year.
- Knowledge graph with prerequisites and dependencies.
- Mastery evidence and spaced review.
- Timed mock exams and performance analysis.
- Distinguish official syllabus facts from recommended preparation topics.
- Update against 2027 and 2028 official releases when available; never treat an earlier syllabus as guaranteed future scope.

### Phase 09 — Mathematical Journal
- Scheduled research digest and paper discovery.
- Separate peer-reviewed publications from preprints.
- Original paper/institution links, accessible explanations and mathematical reading exercises.
- Email delivery only after explicit account integration and schedule confirmation.
- Avoid duplicate delivery and preserve source citations.

## Mandatory workflow for every Work session

1. **Orient:** Read this skill, repository README, docs/STATUS.md, docs/PROGRESS.md, docs/PRODUCT_ROADMAP.md, relevant ADRs and the files being changed.
2. **Inspect Git:** Check current branch, working tree, latest commits, open PRs, CI and default branch. Never assume a previous branch or SHA remains current.
3. **Establish baseline:** Run the smallest relevant existing tests before editing. If tests cannot be run, state why and do not claim they passed.
4. **Plan:** Identify scope, dependencies, data migrations, security impact and acceptance criteria. For destructive changes, prepare an explicit deletion/migration inventory.
5. **Implement incrementally:** Small, coherent commits. Preserve current interfaces unless a documented migration is required.
6. **Test:** Unit tests, API tests, frontend tests, typecheck/build, and browser smoke tests where relevant. Use temporary project copies and synthetic documents—not the user's real books or notes.
7. **Review:** Inspect the diff for accidental deletion, secret leakage, generated artifacts, dependency drift, incorrect feature claims and broken docs.
8. **Document:** Update STATUS/PROGRESS/README/roadmap only with verified facts. Keep planned, partial and implemented features distinct.
9. **Publish safely:** Work on a feature branch, push commits, open/update a Draft PR, report exact branch/commit/PR/CI state. Do not merge to main without explicit authorization.
10. **Handoff:** Provide changed files, tests actually run, results, known limitations, next task and any manual steps required from the user.

## Repository consolidation rules

- Never run broad destructive commands such as `git clean -xfd`, recursive deletion, or mass file deletion without an audited allowlist.
- Do not delete `demo/`, `mathnb/`, `mathnb_marimo/`, `mathnb_web/`, tests, lockfiles, Docker assets, notices, patches or ADRs merely because they look old.
- Do not remove a file until checking imports, route references, scripts, CI workflows, docs links, build configuration and history.
- Keep one authoritative implementation for each user-facing workflow; mark legacy paths clearly and plan deprecation before removal.
- Keep `package-lock.json` committed; use `npm ci` only in the directory containing the matching lockfile.
- Keep the main branch deployable and the README's commands aligned with actual repository paths.
- Branch consolidation must preserve commit history where practical. Prefer a reviewed PR from a verified integration branch rather than rewriting main history.
- Archive or delete stale branches only after checking whether they contain unique commits. Ask the repository owner before deleting remote branches.

## UI/UX principles

- The three-column study workbench remains the primary daily learning surface.
- Notes should be concise and structured; avoid flooding the student with redundant AI prose.
- Keep lesson, textbook, assignment, handwritten solution, code experiment and feedback visibly connected.
- Allow adjustable panel widths and responsive layouts.
- Make save state, submission state, AI request state and conflicts unmistakable.
- Prefer keyboard-friendly workflows and reliable iPad pointer/Apple Pencil behavior.
- Do not use decorative UI to imply unavailable AI, OCR, Jupyter or grading functionality.

## Mathematics quality standards

- Distinguish definitions, assumptions, propositions, theorems, proofs, examples and numerical observations.
- Check theorem hypotheses and domains.
- For numerical algorithms, explain truncation/rounding error, conditioning, stability, convergence and computational complexity where relevant.
- Code examples must be executable and include validation or test cases.
- Numerical output is evidence, not a proof.
- Never fabricate textbook page numbers, paper citations, competition rules or test results.
- Encourage the student to attempt reasoning before revealing complete solutions when the task is a learning assignment.

## Definition of done

A task is done only when:
- The requested behavior exists in code, not just a mock UI.
- Relevant tests pass and the exact commands/results are reported.
- Existing data formats and user files remain compatible or have a tested migration.
- Security and privacy boundaries are respected.
- Documentation accurately describes implementation and limitations.
- The change is committed on the intended feature branch and linked in the handoff.
