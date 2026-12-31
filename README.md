# countdown-timer-widget: free JavaScript countdown timer widget for websites

countdown-timer-widget is a free, open-source JavaScript countdown timer widget for websites that counts down to launches, sales, events and offers in any time zone. It is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev), has no dependencies and works from npm, a CDN script tag or plain data attributes.

Count down to a date in any IANA time zone, show days, hours, minutes and seconds or a compact clock, run evergreen timers that start on each visitor's first visit, and drop it in with data attributes. Screen readers hear the time left once a minute instead of every second. Under 6 kB min+gzip.

[![CI](https://github.com/asimcreative/countdown-timer-widget/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/countdown-timer-widget/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/@asimcreative/countdown-timer-widget.svg)](https://www.npmjs.com/package/@asimcreative/countdown-timer-widget) [![size](https://img.shields.io/badge/min%2Bgzip-under%206%20kB-00a67d.svg)](#size) [![dependencies](https://img.shields.io/badge/dependencies-0-00a67d.svg)](package.json) [![types](https://img.shields.io/badge/types-included-3178c6.svg)](types/index.d.ts) [![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Live demo:** https://asimcreative.github.io/countdown-timer-widget/

**Install:** `npm install @asimcreative/countdown-timer-widget`

[![countdown-timer-widget demo page with a days, hours, minutes and seconds countdown to New Year 2027 in Asia/Karachi](docs/screenshot.webp)](https://asimcreative.github.io/countdown-timer-widget/)

```html
<div data-countdown="2027-01-01T00:00" data-time-zone="Asia/Karachi"
     data-complete-message="Happy New Year!">New Year in Karachi</div>

<script src="https://cdn.jsdelivr.net/gh/asimcreative/countdown-timer-widget@v1.0.3/dist/countdown-timer-widget.min.js"></script>
```

That is all: the script finds every `[data-countdown]` element and starts it.

## Features

- Count down to a `Date`, a timestamp, an ISO string or a wall-clock time in any **IANA time zone** (`Asia/Karachi`, `Europe/London`, `America/New_York`), DST included, using `Intl` only
- **Full** format (a box per unit with labels) or **compact** (`2d 03:04:05`), choose the units, pad or trim leading zeros
- Unit names and digits localised through `Intl` (English, Urdu, German, Arabic and every other locale the browser knows)
- `onTick` and `onComplete` callbacks, a `countdown:complete` DOM event and an optional completion message
- **Evergreen mode**: a per-visitor duration ("48 hours from your first visit") kept in localStorage, with optional restart
- **Auto-init** from data attributes, and as many instances as you like on one shared, second-aligned clock
- **Accessible**: `role="timer"`, visual digits hidden from screen readers and a polite live region that changes **once a minute**, not every second
- Light, dark and system themes, CSS variables, reduced motion, RTL friendly
- No dependencies, TypeScript declarations included

## Install

```bash
npm install @asimcreative/countdown-timer-widget
```

```js
import { Countdown, autoInit } from '@asimcreative/countdown-timer-widget';

new Countdown('#launch', {
  to: '2027-03-01T09:00',
  timeZone: 'Asia/Karachi',
  completeMessage: 'We are live!',
});

autoInit(); // start every [data-countdown] element
```

CommonJS works too: `const { Countdown } = require('@asimcreative/countdown-timer-widget');`

### Script tag

```html
<script src="https://cdn.jsdelivr.net/gh/asimcreative/countdown-timer-widget@v1.0.3/dist/countdown-timer-widget.min.js"></script>
```

The UMD build exposes `window.CountdownTimerWidget` (`Countdown`, `createCountdown`, `autoInit`, `parseTarget`, `parseDuration`) and auto-initialises `[data-countdown]` elements when the page is ready. Add `data-manual` to the script tag to turn that off. An ES module build is at `dist/countdown-timer-widget.min.mjs`.

Styles are injected once. Pass `injectStyles: false` and include `dist/countdown-timer-widget.css` (also exported as `@asimcreative/countdown-timer-widget/css`) to ship them yourself.

Put fallback text inside the element ("Sale ends 1 March at 9 am PKT"). It is replaced when the countdown starts and restored by `destroy()`, so visitors without JavaScript still see something useful.

## Usage

### Time zones

```js
// Midnight in Karachi, wherever the visitor is
new Countdown('#a', { to: '2027-01-01T00:00', timeZone: 'Asia/Karachi' });

// Exact instants ignore timeZone
new Countdown('#b', { to: '2027-01-01T00:00:00Z' });
new Countdown('#c', { to: '2027-01-01T00:00:00+05:00' });
new Countdown('#d', { to: new Date(2027, 0, 1) });   // visitor's own midnight
```

Wall-clock strings (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm` or `YYYY-MM-DDTHH:mm:ss`) are read in `timeZone`, or in the visitor's own zone when you leave it out. Daylight saving is handled; a time skipped when clocks go forward (02:30 on a spring-forward night) moves forward by the gap. Unknown zones throw a `RangeError`. Dates and times that do not exist on the calendar or clock (`2027-02-30`, `2027-13-01`, `24:00`) throw a `TypeError` instead of rolling over to another day.

### Formats

```js
new Countdown('#full', { to, format: 'full' });                       // [02] [03] [04] [05] with labels
new Countdown('#compact', { to, format: 'compact' });                 // 2d 03:04:05
new Countdown('#hours', { to, units: ['hours', 'minutes'] });         // 51 h 04 m (hours absorb days)
new Countdown('#short', { to, labels: 'short' });                     // days, hr, min, sec
new Countdown('#custom', { to, labels: { days: ['Day', 'Days'], hours: 'Hrs', minutes: 'Min', seconds: 'Sec' } });
new Countdown('#plain', { to, labels: false, pad: false, trim: true });
```

### Urdu and other languages

Labels and digits come from `Intl` using `locale`, or the nearest `lang` attribute:

```html
<div lang="ur" dir="rtl" data-countdown="2027-03-23T00:00" data-time-zone="Asia/Karachi"
     data-label="یومِ پاکستان میں باقی وقت"></div>
```

```js
new Countdown('#ur', {
  to: '2027-03-23T00:00',
  timeZone: 'Asia/Karachi',
  locale: 'ur',
  strings: {
    remaining: '{time} باقی ہیں',
    lessThanMinute: 'ایک منٹ سے کم وقت باقی ہے',
    complete: 'الٹی گنتی مکمل ہو گئی',
  },
  completeMessage: 'یومِ پاکستان مبارک!',
});
```

### Evergreen timers

```js
// 48 hours from this visitor's first visit, remembered in localStorage
new Countdown('#offer', { evergreen: '48h', completeMessage: 'This offer has ended' });

// Custom key, and start again when it runs out
new Countdown('#daily', { evergreen: { duration: '1d', key: 'daily-deal', restart: true } });
```

Durations: milliseconds or text such as `48h`, `2d 6h`, `1d12h30m`, `90m`, `45s`, `1w`. The start time is stored under `ctw:<key>` (key defaults to the element `id`). If storage is blocked, the timer starts fresh on each load. `countdown.reset()` starts a new period. Evergreen timers are a sales tool: please keep them honest.

### Callbacks and events

```js
new Countdown('#a', {
  to: '2027-01-01T00:00:00Z',
  onTick: (parts) => console.log(parts.days, parts.hours, parts.minutes, parts.seconds),
  onComplete: (countdown) => document.body.classList.add('launched'),
});

document.addEventListener('countdown:complete', (e) => {
  console.log('done', e.target, e.detail.countdown);
});
```

A target in the past completes immediately (and `onComplete` runs once).

## Data attributes

| Attribute | Option |
| --- | --- |
| `data-countdown="2027-01-01T00:00"` | `to` (leave empty with `data-evergreen`) |
| `data-time-zone="Asia/Karachi"` | `timeZone` |
| `data-format="compact"` | `format` |
| `data-units="hours,minutes,seconds"` | `units` |
| `data-labels="short"` / `"none"` | `labels` |
| `data-locale="ur"` | `locale` |
| `data-pad="false"`, `data-trim` | `pad`, `trim` |
| `data-complete-message="Live now"` | `completeMessage` |
| `data-evergreen="48h"`, `data-evergreen-key`, `data-evergreen-restart` | `evergreen` |
| `data-theme="dark"` | `theme` |
| `data-label="Sale ends in"` | `label` |
| `data-announce="off"` | `announce` |

`autoInit(root?, defaults?)` starts every matching element inside `root` that is not running yet and returns the instances. Options in `defaults` apply to all of them; data attributes win. An element with an invalid date is skipped with a console warning.

## API

| | Description |
| --- | --- |
| `new Countdown(element \| selector, options)` | Create and (by default) start a countdown. A second one on the same element replaces the first. |
| `createCountdown(element, options)` | Same as `new Countdown`. |
| `autoInit(root?, defaults?)` | Start every `[data-countdown]` element. |
| `Countdown.get(element)` | The instance for an element, or `null`. |
| `countdown.start()` / `stop()` | Resume or pause updates (the target does not move). |
| `countdown.remaining()` | Milliseconds left. |
| `countdown.parts()` | `{ total, days, hours, minutes, seconds }` for the units shown. |
| `countdown.update(options)` | Change options, for example a new `to`, and restart. |
| `countdown.reset()` | Evergreen only: start a new period. |
| `countdown.destroy()` | Stop and restore the element's original content and attributes. |
| `parseTarget(to, timeZone?)` | The target as ms since the epoch. |
| `parseDuration(text)` | A duration such as `'2d 6h'` in ms. |

## Options

| Option | Default | Description |
| --- | --- | --- |
| `to` | | Target date: `Date`, timestamp, ISO string, or wall-clock string read in `timeZone`. |
| `timeZone` | visitor's zone | IANA zone for wall-clock targets. |
| `format` | `'full'` | `'full'` or `'compact'`. |
| `units` | all four | Any of `'days'`, `'hours'`, `'minutes'`, `'seconds'`. The largest shown absorbs the rest. |
| `labels` | `'long'` | `'long'`, `'short'`, `'narrow'`, an object of custom labels (string or `[singular, plural]`), or `false`. |
| `locale` | nearest `[lang]` | Locale for digits and labels. |
| `pad` | `true` | Two-digit values. |
| `trim` | `false` | Hide leading units that are zero. |
| `completeMessage` | `''` | Text shown (and announced) when the countdown ends. |
| `evergreen` | `null` | Duration, or `{ duration, key, restart }`. |
| `label` | `''` | Accessible name, e.g. "Sale ends in". |
| `announce` | `'minute'` | `'minute'` or `'off'`. |
| `strings` | English | `{ remaining: '{time} remaining', lessThanMinute, complete }`. |
| `theme` | `'auto'` | `'auto'`, `'light'` or `'dark'`. |
| `autoStart` | `true` | Start ticking straight away. |
| `injectStyles` | `true` | Inject the default stylesheet. |
| `nonce` | `''` | CSP nonce for the injected `<style>`. |
| `onTick(parts, countdown)` | | Every second. |
| `onComplete(countdown)` | | Once, when time is up. |

## Theming

```css
.ctw {
  --ctw-bg: #ffffff;        /* unit boxes */
  --ctw-fg: #111827;
  --ctw-muted: #6b7280;     /* labels */
  --ctw-border: rgba(17, 24, 39, 0.14);
  --ctw-accent: #e11d48;    /* completion message */
  --ctw-radius: 12px;
  --ctw-gap: 10px;
  --ctw-size: 2.5rem;       /* digit size */
  --ctw-box: 5rem;          /* minimum box width */
  --ctw-font: "Inter", system-ui, sans-serif;
  --ctw-compact-size: 1.25rem;
}
```

Class names: `.ctw` (`data-format`, `data-theme`, `data-state="complete"`), `.ctw-display`, `.ctw-unit` (`data-unit`), `.ctw-value`, `.ctw-label`, `.ctw-message`, `.ctw-sr`.

## Accessibility

- The element gets `role="timer"` and, with `label`, an accessible name.
- The ticking digits are `aria-hidden`. A visually hidden `aria-live="polite"` region holds a sentence such as "2 days, 3 hours and 4 minutes remaining" that only changes when the minute changes, so screen reader users get an update about once a minute instead of 60 interruptions. Under a minute it says "Less than a minute remaining", and at the end it announces the completion message. Turn it off with `announce: 'off'`.
- The sentence uses `Intl` for units and lists, so it is spoken in the page language; the wording is configurable with `strings`.
- The small digit animation is removed under `prefers-reduced-motion`.
- Digits use tabular numbers so the layout does not jump. The flex layout follows `dir="rtl"`.

## How it keeps time

Every countdown on the page shares one `setTimeout` aligned to the start of each second, and each tick computes the time left from `Date.now()`, so timers never drift, stay in step with each other and catch up instantly after a background tab is throttled. The timer stops when no countdown is running. The visitor's clock is trusted; for a strict deadline, also check on the server.

## Browser support

All evergreen browsers: Chrome, Edge, Firefox and Safari (including iOS Safari and Chrome for Android). Time zones need `Intl.DateTimeFormat` with `timeZone` (every modern browser); localised unit names use `Intl.NumberFormat` units and `Intl.ListFormat`, with an English fallback on older engines. Internet Explorer is not supported.

## Size

The minified UMD build (`dist/countdown-timer-widget.min.js`, styles included) is **under 6 kB min+gzip**, about 5 kB at release. `npm test` fails if a build goes over the budget.

## Development

```bash
npm install
npm test        # node:test + jsdom, with mocked timers
npm run build   # writes dist/ with esbuild
```

Source is in `src/` as plain ES modules. `dist/` is committed so the demo page and CDN links work straight from the repository; run `npm run build` after changing `src/`.

## Contributing

Issues and pull requests are welcome. Please keep it small and dependency-free, add a test for any behaviour change and run `npm test` and `npm run build`. For larger changes, open an issue first.

## FAQ

### Is this countdown timer free to use?

Yes. It is open source under the MIT licence, so you can use it on personal and commercial websites for free.

### How do I add a countdown timer to my website?

Add an element with a `data-countdown` attribute set to the target date (plus `data-time-zone` if needed) and include the script from the CDN, as in the example at the top. The script finds every `[data-countdown]` element and starts it, so no extra JavaScript is needed.

### Can it count down in a specific time zone?

Yes. Give a wall-clock time and any IANA time zone, such as `Asia/Karachi`, `Europe/London` or `America/New_York`, and daylight saving time is handled with the browser's `Intl` API.

### What is an evergreen countdown timer?

A timer that starts on each visitor's first visit, for example 48 hours from then. The start time is kept in localStorage, and the timer can start again when it runs out (see [Evergreen timers](#evergreen-timers)).

### Does it work with Urdu or other languages?

Yes. Unit names come from the browser's `Intl` API in the page language, the announcement sentences can be translated, and right-to-left layouts such as Urdu and Arabic are supported.

### How big is it?

The minified build with styles included is under 6 kB min+gzip and has no dependencies. A test fails if a build goes over that budget.

## License

[MIT](LICENSE) © 2026 [Muhammad Asim Saleem](https://www.asimsaleem.dev)
