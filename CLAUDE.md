# WCAG Encyclopedia

- Vocabulary: `CONTEXT.md`. Use its terms exactly.
- How build, routes, tokens, labs and e2e fit, and the gotchas: `docs/CONVENTIONS.md`.
- Lasting decisions: `docs/adr/`.
- Page list: `ROUTES` in `src/site/routes.ts` (the fixed pages plus one per criterion in `src/criteria/manifest.ts`); after a build, `ls dist dist/criteria` shows the same. Lab list: `src/labs/INDEX.md`, generated from the lab folders.
- Labs: one folder each under `src/labs/`, listed in `src/labs/INDEX.md` (ADR 0004).
- Visual source of truth: `design/new-design/DESIGN-GUIDE.md`.
- Writing standard for posts, test procedures and common questions: `docs/WRITING.md`, checked by `tests/writing.test.ts` (ADR 0007).
- Ticket workflow: `scripts2/RALPH_PROMPT.md`.
- Gate, green before every commit: `npm run verify`; for a docs-only change (Markdown outside `src/`), `npm test`, which holds the writing and source rules. `E2E_PORT` gives a worktree its own preview port.
