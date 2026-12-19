# Progress

Updated at the end of each milestone. Plan: `docs/PLAN.md` section 9.

## v0

- [x] M0: Setup
- [ ] M1: Timer (Free mode)
- [ ] M2: Today and history
- [ ] M3: Extension and penalty (Chrome)

## M0: Setup (done)

- pnpm monorepo (`packages/core`, `apps/web`, `apps/extension` placeholder), strict TypeScript, ESLint, Prettier, Vitest. CI runs lint, typecheck, test and build; nothing is published.
- Web skeleton: Vite, React, Tailwind, design tokens, self-hosted fonts, `strings.ts`, app shell with empty Home, History and Settings routes.
- Core: `Storage` interface (K31), data model types, site config.

Decisions worth remembering:

- Node 26 (`.nvmrc`), pnpm 12, TypeScript pinned to 6.0.x until typescript-eslint supports TS 7.
- `main` requires the `check` status and a pull request.
