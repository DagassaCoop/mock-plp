# Project: Mock PLP (take-home)

Next.js 16 + React 19 + TypeScript product listing page on the Fake Store API. Timeboxed: 45 min target, 60 min max.
Stack: Tailwind CSS v4, Base UI (`@base-ui/react`), nuqs (URL params), TanStack Query, custom Route Handler (BFF). Architecture: Feature-Sliced Design.

Read before working:
- `docs/SPEC.md`: what to build (requirements FR-*, QR-*, acceptance checklist)
- `docs/TECH.md`: stack, API quirks, architecture, conventions
- `docs/DESIGN.md`: UI rules: tokens, layout, components, accessibility (WCAG 2.2 AA), light theme only
- `docs/PROGRESS.md`: milestones, decisions log, session log
- `docs/features/`: one design file per feature (template in its README)

Rules:
- All code, comments, docs and answers in English.
- Prefer simple and working over polished. No cart logic.
- Write or update the feature file before implementing a feature; update PROGRESS.md after each milestone.
- Record any architecture change in TECH.md and the decisions log.
- FSD: import only from lower layers and only through a slice's `index.ts`; the FSD `pages` layer is `src/views`; Next.js routing files in root `app/` stay thin.
- UI work follows DESIGN.md and its definition of done; no `dark:` variants.
- Check current library docs (Context7) before using a library API.

Agents (`.claude/agents/`):
- `tech-lead` (Opus): orchestrator. Plans from the docs and the user's request, writes feature files, briefs `executor`, reviews and corrects, updates PROGRESS.md, asks the user on real decisions. Never writes code. Start it as the main session: `claude --agent tech-lead`.
- `executor` (Sonnet): implements a brief, writes code without comments, commits each large logical block, returns a structured report.
- Git: each session works on its own branch `session/<YYYY-MM-DD>-<topic>`, created from the current HEAD. Commit messages never mention Claude, Anthropic or AI (attribution is off in `.claude/settings.json`).
- Parallel tracks: parallel executors run in separate git worktrees, each on its own track branch `<session-branch>-<track>`, and edit only the files their brief assigns to them. Only the tech lead merges track branches into the session branch (`git merge --no-ff`). Executors never merge. Nothing is ever merged into `main` by agents; that is the user's call. Process and file ownership: `docs/TECH.md` §8.
