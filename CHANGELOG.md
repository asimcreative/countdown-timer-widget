# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.3 - 2026-12-31

Published from GitHub Actions with npm provenance, so npm shows where and how this version was built.

## 1.0.2 - 2026-12-21

Published to npm as `@asimcreative/countdown-timer-widget`.

### Fixed

- Wall-clock targets that do not exist, such as `2027-02-30`, `2027-13-01` or `2027-01-01T24:00`, were silently rolled over (to 2 March, to January 2028, to the next day) and the widget counted down to the wrong moment. They now throw a `TypeError` like any other invalid date, so `autoInit` skips the element with a console warning.
- An error thrown in one countdown's `onTick` or `onComplete` callback stopped the clock shared by all countdowns, so every timer on the page froze. The error is still reported as uncaught, but the clock keeps running.
- `update({ strings: { ... } })` replaced all announcement texts instead of only the given ones, so a partial update threw `Cannot read properties of undefined (reading 'replace')` and left the countdown stopped, or announced "undefined". The other texts are now kept, as in the constructor.

## 1.0.1 - 2026-12-16

### Changed

- The README and demo page now install from GitHub (`npm install github:asimcreative/countdown-timer-widget`) because the package is not on npm yet. The npm badge and npm links are gone, and the CDN snippets (README, demo page and the demo's snippet builder) now point to the file in this repository through jsDelivr's GitHub endpoint.
- Rebuilt `dist/` for the new version banner. No code changes.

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
