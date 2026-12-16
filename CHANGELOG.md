# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

First release.

### Added

- `Countdown` class and `createCountdown()`, with `start`, `stop`, `update`, `reset` and `destroy`.
- Targets as `Date`, timestamp, ISO string or wall-clock string in any IANA time zone, DST aware, using `Intl` only.
- Full and compact formats, unit selection, padding, trimming and localised labels through `Intl`.
- `onTick` and `onComplete` callbacks, `countdown:complete` event and completion message.
- Evergreen mode with a per-visitor start time in localStorage and optional restart.
- `autoInit()` from data attributes; the UMD build starts `[data-countdown]` elements automatically.
- One shared, second-aligned clock for all instances.
- `role="timer"` and a polite live region updated once a minute, with translatable strings.
- Light, dark and system themes with CSS variables and reduced motion support.
- ESM, UMD and CSS builds, TypeScript declarations and a demo page.
