# Changelog

All notable changes are listed here. Format based on Keep a Changelog.

## [Unreleased]

### Added

- Monorepo scaffold, CI (tests only) and docs stubs.
- Web skeleton: Vite, React, Tailwind, design tokens, self-hosted fonts, app shell with Home, History and Settings routes.
- Core: Storage interface (K31), data model types and site config.
- Core: timer state machine (free mode), penalty calculation and 04:00 day helper.
- Web: DexieStorage (append-only, idempotent appends) and persistent storage request.
- Web: home screen with a centered timer, Pause/Resume (K2), two-press Stop, save-failure retry, tab title and favicon, Today total in the top bar, full screen button.
- Colors: new `--pause` yellow; Start/Resume green, Pause yellow, Stop red; Focusing/Paused status in the top bar; yellow paused favicon. Timer is larger and scales with the screen.
- Geist (self-hosted, tabular numbers) replaces Inter and JetBrains Mono.
- Core: Pause and Resume events; paused time is never counted and never penalised.
