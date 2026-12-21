import { test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { setupDom } from './dom.js';
import { Countdown, createCountdown, autoInit, optionsFromData } from '../src/index.js';
import lib from '../src/index.js';

const NOW = Date.UTC(2026, 11, 16, 10, 0, 0); // 16 Dec 2026, 10:00:00 UTC
const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

let made = [];
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const values = (el) => Array.from(el.querySelectorAll('.ctw-value')).map((n) => n.textContent);
const labels = (el) => Array.from(el.querySelectorAll('.ctw-label')).map((n) => n.textContent);
const sr = (el) => el.querySelector('.ctw-sr');

function make(target, options) {
  const c = new Countdown(target, options);
  made.push(c);
  return c;
}

beforeEach((t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: NOW });
  setupDom('<div id="a">Offer ends soon</div><div id="b"></div>');
});

afterEach(() => {
  made.forEach((c) => c.destroy());
  made = [];
});

test('renders days, hours, minutes and seconds with labels', () => {
  const el = $('#a');
  make(el, { to: NOW + 2 * DAY + 3 * HOUR + 4 * MIN + 5 * SEC });
  assert.deepEqual(values(el), ['02', '03', '04', '05']);
  assert.deepEqual(labels(el), ['days', 'hours', 'minutes', 'seconds']);
  assert.equal(el.getAttribute('role'), 'timer');
  assert.equal(el.querySelector('.ctw-display').getAttribute('aria-hidden'), 'true');
  assert.equal(el.dataset.format, 'full');
  assert.ok($('#ctw-css'));
});

test('ticks every second on a shared clock', (t) => {
  const a = $('#a');
  const b = $('#b');
  make(a, { to: NOW + 10 * SEC });
  make(b, { to: NOW + 70 * SEC, format: 'compact', units: ['minutes', 'seconds'] });
  assert.equal(values(a)[3], '10');
  assert.equal(b.querySelector('.ctw-display').textContent, '01:10');
  t.mock.timers.tick(1005);
  assert.equal(values(a)[3], '09');
  assert.equal(b.querySelector('.ctw-display').textContent, '01:09');
  t.mock.timers.tick(3000);
  assert.equal(values(a)[3], '06');
  assert.equal(b.querySelector('.ctw-display').textContent, '01:06');
});

test('reads wall-clock targets in the given time zone', () => {
  // 2026-12-17 00:00 in Karachi is 2026-12-16 19:00 UTC: 9 hours from NOW.
  const c = make('#a', { to: '2026-12-17T00:00', timeZone: 'Asia/Karachi' });
  assert.equal(c.remaining(), 9 * HOUR);
  assert.deepEqual(values($('#a')), ['00', '09', '00', '00']);
});

test('compact format and custom units', () => {
  make('#a', { to: NOW + 2 * DAY + 3 * HOUR + 4 * MIN + 5 * SEC, format: 'compact' });
  assert.equal($('#a .ctw-display').textContent, '2d 03:04:05');
  assert.equal($('#a').dataset.format, 'compact');
  make('#b', { to: NOW + 2 * DAY + 3 * HOUR, units: ['hours', 'minutes'] });
  assert.deepEqual(values($('#b')), ['51', '00']);
});

test('labels: short, custom, hidden, and localised from [lang]', () => {
  make('#a', { to: NOW + 1 * DAY + 2 * HOUR, labels: { days: ['Day', 'Days'], hours: 'Hrs', minutes: 'Min', seconds: 'Sec' } });
  assert.deepEqual(labels($('#a')), ['Day', 'Hrs', 'Min', 'Sec']);
  make('#b', { to: NOW + 1 * DAY, labels: false, pad: false });
  assert.equal($('#b .ctw-label'), null);
  assert.deepEqual(values($('#b')), ['1', '0', '0', '0']);

  setupDom('<div id="ur" lang="ur"></div>');
  make('#ur', { to: NOW + 2 * DAY });
  assert.equal(labels($('#ur'))[0], 'دن');
});

test('trim hides leading units that are zero', (t) => {
  const el = $('#a');
  make(el, { to: NOW + 1 * HOUR + 2 * SEC, trim: true });
  assert.deepEqual(Array.from(el.querySelectorAll('.ctw-unit')).map((u) => u.dataset.unit), ['hours', 'minutes', 'seconds']);
  t.mock.timers.tick(3 * SEC);
  assert.deepEqual(Array.from(el.querySelectorAll('.ctw-unit')).map((u) => u.dataset.unit), ['minutes', 'seconds']);
});

test('onTick receives the parts', (t) => {
  const onTick = mock.fn();
  make('#a', { to: NOW + 5 * SEC, onTick });
  t.mock.timers.tick(1005);
  const parts = onTick.mock.calls.at(-1).arguments[0];
  assert.equal(parts.seconds, 4);
  assert.equal(parts.days, 0);
});

test('an error in one callback does not stop the other countdowns', (t) => {
  // The mocked clock cannot go on after a timer that throws, so the error
  // that is thrown again (a timer without a delay) is collected here.
  const rethrown = [];
  const later = globalThis.setTimeout;
  t.mock.method(globalThis, 'setTimeout', (fn, ms) => (ms === undefined ? rethrown.push(fn) : later(fn, ms)));
  let calls = 0;
  make('#a', {
    to: NOW + 10 * SEC,
    onTick() {
      calls += 1;
      if (calls === 2) throw new Error('boom');
    },
  });
  make('#b', { to: NOW + 10 * SEC });
  t.mock.timers.tick(1005);
  assert.equal(values($('#b'))[3], '09');
  t.mock.timers.tick(2000);
  assert.equal(values($('#a'))[3], '07');
  assert.equal(values($('#b'))[3], '07');
  assert.equal(rethrown.length, 1);
  assert.throws(rethrown[0], /boom/);
});

test('completes with a callback, an event and a message', (t) => {
  const onComplete = mock.fn();
  const events = [];
  document.addEventListener('countdown:complete', (e) => events.push(e.detail.countdown));
  const c = make('#a', { to: NOW + 2 * SEC, onComplete, completeMessage: 'The sale has started!' });
  t.mock.timers.tick(2005);
  assert.equal(onComplete.mock.callCount(), 1);
  assert.equal(onComplete.mock.calls[0].arguments[0], c);
  assert.deepEqual(events, [c]);
  assert.equal($('#a').dataset.state, 'complete');
  assert.equal($('#a .ctw-message').textContent, 'The sale has started!');
  assert.equal(sr($('#a')).textContent, 'The sale has started!');
  t.mock.timers.tick(10 * SEC);
  assert.equal(onComplete.mock.callCount(), 1, 'only once');
});

test('without a message it stops at zero and announces the default text', (t) => {
  make('#a', { to: NOW + 1 * SEC });
  t.mock.timers.tick(1005);
  assert.deepEqual(values($('#a')), ['00', '00', '00', '00']);
  assert.equal(sr($('#a')).textContent, 'Countdown finished');
});

test('a target in the past completes straight away', () => {
  const onComplete = mock.fn();
  make('#a', { to: NOW - DAY, onComplete });
  assert.equal(onComplete.mock.callCount(), 1);
  assert.equal($('#a').dataset.state, 'complete');
});

test('announces once a minute, not every second', async (t) => {
  const el = $('#a');
  make(el, { to: NOW + 2 * MIN + 30 * SEC, label: 'Sale ends in' });
  const live = sr(el);
  assert.equal(el.getAttribute('aria-label'), 'Sale ends in');
  assert.equal(live.getAttribute('aria-live'), 'polite');
  assert.equal(live.getAttribute('aria-atomic'), 'true');
  assert.equal(live.textContent, '2 minutes remaining');

  const changes = [];
  new window.MutationObserver((records) => changes.push(...records)).observe(live, { childList: true, characterData: true, subtree: true });
  // 2:30 left. The clock ticks just after each second; the text stays
  // "2 minutes" until less than 2:00 is left, about 31 seconds in.
  for (let i = 0; i < 30; i++) t.mock.timers.tick(SEC);
  await Promise.resolve(); // MutationObserver callbacks run as microtasks
  assert.equal(changes.length, 0, 'no announcements within the minute');
  assert.equal(live.textContent, '2 minutes remaining');
  t.mock.timers.tick(2 * SEC);
  assert.equal(live.textContent, '1 minute remaining');
  for (let i = 0; i < 60; i++) t.mock.timers.tick(SEC);
  assert.equal(live.textContent, 'Less than a minute remaining');
});

test('announcement text is translatable and can be turned off', () => {
  make('#a', { to: NOW + 3 * HOUR, strings: { remaining: 'Only {time} left!' } });
  assert.equal(sr($('#a')).textContent, 'Only 3 hours left!');
  make('#b', { to: NOW + 3 * HOUR, announce: 'off' });
  assert.equal(sr($('#b')), null);
});

test('update() with one string keeps the other strings', (t) => {
  const c = make('#a', { to: NOW + 3 * HOUR, strings: { complete: 'Offer over' } });
  c.update({ strings: { lessThanMinute: 'Nearly done' } });
  assert.equal(sr($('#a')).textContent, '3 hours remaining');
  c.update({ to: NOW + 30 * SEC });
  assert.equal(sr($('#a')).textContent, 'Nearly done');
  t.mock.timers.tick(31 * SEC);
  assert.equal(sr($('#a')).textContent, 'Offer over');
});

test('evergreen: the same deadline for a visitor across page loads', (t) => {
  const c = make('#a', { evergreen: '48h' });
  assert.equal(c.remaining(), 48 * HOUR);
  assert.equal(window.localStorage.getItem('ctw:a'), String(NOW));
  c.destroy();

  t.mock.timers.tick(5 * HOUR); // "come back later"
  const again = make('#a', { evergreen: { duration: '48h' } });
  assert.equal(again.remaining(), 43 * HOUR);
});

test('evergreen: uses a custom key and stays complete once expired', () => {
  window.localStorage.setItem('ctw:launch', String(NOW - 3 * DAY));
  const onComplete = mock.fn();
  make('#a', { evergreen: { duration: '2d', key: 'launch' }, onComplete });
  assert.equal(onComplete.mock.callCount(), 1);
  assert.equal($('#a').dataset.state, 'complete');
});

test('evergreen: restart begins a new period', (t) => {
  const onComplete = mock.fn();
  const c = make('#a', { evergreen: { duration: '10s', restart: true }, onComplete });
  t.mock.timers.tick(10 * SEC + 5);
  assert.equal(onComplete.mock.callCount(), 1);
  assert.equal($('#a').hasAttribute('data-state'), false);
  assert.ok(c.remaining() > 9 * SEC);
  assert.deepEqual(values($('#a')).slice(-1), ['10']);
});

test('evergreen: reset() starts over and bad durations throw', (t) => {
  const c = make('#a', { evergreen: '1h' });
  t.mock.timers.tick(20 * MIN);
  c.reset();
  assert.equal(c.remaining(), HOUR);
  assert.throws(() => make('#b', { evergreen: 'soon' }), TypeError);
});

test('stop, start, update and destroy', (t) => {
  const el = $('#a');
  el.setAttribute('aria-label', 'Original');
  const c = make(el, { to: NOW + 10 * SEC, label: 'Countdown' });
  c.stop();
  t.mock.timers.tick(3005);
  assert.equal(values(el)[3], '10', 'stopped');
  c.start();
  assert.equal(values(el)[3], '07', 'catches up on start');
  c.update({ to: NOW + 1 * HOUR });
  assert.equal(values(el)[1], '00');
  assert.equal(values(el)[2], '59');
  c.destroy();
  assert.equal(el.innerHTML, 'Offer ends soon');
  assert.equal(el.getAttribute('aria-label'), 'Original');
  assert.equal(el.hasAttribute('role'), false);
  assert.equal(el.hasAttribute('class'), false);
  assert.equal(Countdown.get(el), null);
});

test('a second Countdown on the same element replaces the first', () => {
  const first = make('#a', { to: NOW + HOUR });
  const second = make('#a', { to: NOW + 2 * HOUR });
  assert.equal(Countdown.get($('#a')), second);
  assert.equal($$('#a .ctw-display').length, 1);
  assert.notEqual(first, second);
});

test('autoInit reads data attributes and skips initialised elements', () => {
  setupDom(`
    <section id="root">
      <div id="one" data-countdown="2026-12-17T00:00" data-time-zone="Asia/Karachi" data-format="compact" data-units="hours,minutes,seconds"></div>
      <div id="two" data-countdown data-evergreen="2h" data-evergreen-key="promo" data-labels="short" data-label="Offer ends in"></div>
      <div id="three" data-countdown="2026-12-16T10:00:05Z" data-complete-message="Live now" data-pad="false"></div>
      <div id="bad" data-countdown="whenever"></div>
    </section>
  `);
  const warn = mock.method(console, 'warn', () => {});
  const list = autoInit();
  made.push(...list);
  assert.equal(list.length, 3);
  assert.equal(warn.mock.callCount(), 1, 'the bad element is reported and skipped');
  assert.equal($('#one .ctw-display').textContent, '09:00:00');
  assert.equal($('#two').getAttribute('aria-label'), 'Offer ends in');
  assert.equal(window.localStorage.getItem('ctw:promo'), String(NOW));
  assert.equal(labels($('#two'))[1], 'hr');
  assert.deepEqual(values($('#three')), ['0', '0', '0', '5']);
  assert.equal(Countdown.get($('#one')), list[0]);
  const again = autoInit();
  assert.equal(again.length, 3);
  again.forEach((c, i) => assert.equal(c, list[i], 'running it again returns the same instances'));
  warn.mock.restore();
});

test('autoInit can be scoped and given defaults', () => {
  setupDom('<div id="x"><span data-countdown="2026-12-16T11:00:00Z"></span></div><span id="y" data-countdown="2026-12-16T11:00:00Z"></span>');
  const list = autoInit($('#x'), { format: 'compact', units: ['minutes', 'seconds'] });
  made.push(...list);
  assert.equal(list.length, 1);
  assert.equal($('#x .ctw-display').textContent, '60:00');
  assert.equal($('#y').classList.contains('ctw'), false);
});

test('optionsFromData maps attributes to options', () => {
  const el = document.createElement('div');
  el.setAttribute('data-countdown', '2027-01-01');
  el.setAttribute('data-trim', '');
  el.setAttribute('data-labels', 'none');
  el.setAttribute('data-evergreen', '3d');
  el.setAttribute('data-evergreen-restart', 'true');
  el.setAttribute('data-theme', 'dark');
  assert.deepEqual(optionsFromData(el), {
    to: '2027-01-01',
    theme: 'dark',
    labels: false,
    trim: true,
    evergreen: { duration: '3d', key: undefined, restart: true },
  });
});

test('theme, nonce and injectStyles', () => {
  make('#a', { to: NOW + HOUR, theme: 'dark', nonce: 'abc' });
  assert.equal($('#a').dataset.theme, 'dark');
  assert.equal($('#ctw-css').getAttribute('nonce'), 'abc');
  assert.match($('#ctw-css').textContent, /prefers-reduced-motion/);
  setupDom('<div id="c"></div>');
  make('#c', { to: NOW + HOUR, injectStyles: false });
  assert.equal($('#ctw-css'), null);
});

test('throws for a missing element or an invalid target', () => {
  assert.throws(() => new Countdown('#nope', { to: NOW }), TypeError);
  assert.throws(() => new Countdown('#a', { to: 'later' }), TypeError);
});

test('createCountdown and the default export', () => {
  const c = createCountdown('#a', { to: NOW + HOUR });
  made.push(c);
  assert.ok(c instanceof Countdown);
  assert.equal(lib.Countdown, Countdown);
  assert.equal(lib.autoInit, autoInit);
});
