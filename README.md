# Simple Time Tracking App

![Build](https://github.com/pitgrap/time-tracking-app/actions/workflows/build.yml/badge.svg?branch=main)
![Deploy](https://github.com/pitgrap/time-tracking-app/actions/workflows/deploy.yml/badge.svg)
![GitHub package.json version](https://img.shields.io/github/package-json/v/pitgrap/time-tracking-app)

Starts automatically time tracking after first visit a day and stops after leaving the page.
Uses React and localStorage and runs only in your browser. No cookies or any other tracking is used.

## Usage

Run the app locally or use the public and free version on https://pitgrap.github.io/time-tracking-app/
Make the app as your startpage of your browser or add it as pinned tab to your browser and tracking will work automatically.

## Features

- Starts tracking automatically on the first visit of a day, no start button needed
- Configurable daily work time and automatic break, shows progress and projected end time
- Correct the start time or reset the current day
- Working days setting: days off are not tracked
- History with average working time and overtime, CSV export, delete all entries
- All data stays in your browser's `localStorage`

## Public App

https://pitgrap.github.io/time-tracking-app/

Available in English and German.

## Development

Requires Node.js 24 or 26 and pnpm 11.

```
pnpm install
pnpm start   # dev server
pnpm build   # type check + production build
pnpm test    # run tests
pnpm lint    # lint and format check
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for conventions and the release process, and [CHANGELOG.md](CHANGELOG.md) for
what changed in each version.

## License

[MIT](LICENSE)

