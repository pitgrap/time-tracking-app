# AGENTS.md

Browser-only time tracking app (React 19, TypeScript, Vite, Vitest). See `README.md` for what it does and
`CONTRIBUTING.md` for workflow, commit/changelog conventions and the release process.
`.github/copilot-instructions.md` holds the coding standards.

## Commands

```
pnpm install
pnpm start   # dev server
pnpm build   # tsc -b + vite build
pnpm test    # vitest run
pnpm lint    # eslint + prettier
```

Run `pnpm build`, `pnpm test` and `pnpm lint` before finishing a change; CI runs the same.

## Architecture notes

- Data lives only in `localStorage`: settings under `configuration`, one record per day under `tracking_YYYY-MM-DD`.
- Providers in `src/contexts/` are nested in `App.tsx` (App, Settings, Tracking). `TrackingContextProvider` is always
  mounted and ticks every second; `App` only decides whether to show `Tracking` or `DayOffInfo`. Tracking logic must
  therefore not rely on the `Tracking` component being mounted, and must not record on days off (see `isWorkingDay` in
  `src/models/Settings.ts`).
- Tick-driven state is split into `useTrackingContext` (changes every second) and `useTrackingActions` (stable), so
  components that only need the actions don't re-render every second.
- Tests are colocated with the code as `*.test.ts(x)`; time-dependent tests use `vi.useFakeTimers()` /
  `vi.setSystemTime()`.

## Rules

- All user-facing text goes through i18n, with keys in both `src/i18n/en.json` and `src/i18n/de.json`.
- Add a `CHANGELOG.md` entry under `# Unreleased` for every user-facing change or dependency update.
- Don't bump `version` in `package.json` or rename `# Unreleased` in `CHANGELOG.md`; the manual `Release` workflow does that.
- Dependency overrides belong in `pnpm-workspace.yaml`, not in `package.json`.
