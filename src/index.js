import { css } from './styles.js';
import { parseTarget, parseDuration, breakdown, UNITS } from './time.js';
import { number, unitLabel, compact, spoken } from './format.js';

export { parseTarget, parseDuration };

const DEFAULTS = {
  to: null,
  timeZone: '',
  format: 'full',
  units: UNITS,
  labels: 'long',
  locale: '',
  pad: true,
  trim: false,
  completeMessage: '',
  evergreen: null,
  theme: 'auto',
  label: '',
  announce: 'minute',
  strings: {
    remaining: '{time} remaining',
    lessThanMinute: 'Less than a minute remaining',
    complete: 'Countdown finished',
  },
  autoStart: true,
  injectStyles: true,
  nonce: '',
  onTick: null,
  onComplete: null,
};

const ATTRS = ['class', 'data-format', 'data-theme', 'data-state', 'role', 'aria-label'];
const instances = new WeakMap();

// One shared timer for every running countdown, aligned to the start of
// each second so all instances on a page change together.
const running = new Set();
let clock = null;

function schedule() {
  if (clock || !running.size) return;
  clock = setTimeout(() => {
    clock = null;
    running.forEach((c) => {
      try {
        c.tick();
      } catch (err) {
        // A failing callback must not stop the clock for the other countdowns.
        // Thrown again on its own, so the page still sees an uncaught error.
        setTimeout(() => { throw err; });
      }
    });
    schedule();
  }, 1000 - (Date.now() % 1000) + 5);
}

// Leave no timer behind once the last countdown stops.
function unregister(countdown) {
  running.delete(countdown);
  if (!running.size && clock) {
    clearTimeout(clock);
    clock = null;
  }
}

function store() {
  try {
    return window.localStorage;
  } catch (e) {
    return null;
  }
}

function h(tag, className) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

function injectStyles(nonce) {
  if (document.getElementById('ctw-css')) return;
  const style = document.createElement('style');
  style.id = 'ctw-css';
  if (nonce) style.setAttribute('nonce', nonce);
  style.textContent = css;
  document.head.appendChild(style);
}

export class Countdown {
  constructor(element, options) {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (!el || el.nodeType !== 1) throw new TypeError('countdown-timer-widget: element not found');
    const existing = instances.get(el);
    if (existing) existing.destroy();
    this.el = el;
    this.options = { ...DEFAULTS, ...options };
    this.options.strings = { ...DEFAULTS.strings, ...(options && options.strings) };
    this._original = el.innerHTML;
    this._attrs = ATTRS.map((name) => [name, el.getAttribute(name)]);
    this._setup();
    // Registered only once setup succeeded, so a bad target leaves nothing behind.
    instances.set(el, this);
    if (this.options.autoStart) this.start();
    else this.render();
  }

  static get(el) {
    return instances.get(el) || null;
  }

  _setup() {
    const o = this.options;
    const el = this.el;
    if (o.injectStyles) injectStyles(o.nonce);
    const langEl = el.closest('[lang]');
    this.locale = o.locale || (langEl && langEl.getAttribute('lang')) || undefined;
    this.units = UNITS.filter((u) => o.units.indexOf(u) > -1);
    if (!this.units.length) this.units = UNITS.slice();
    this.target = this._resolveTarget();
    this._done = false;
    this._key = null;

    el.classList.add('ctw');
    el.setAttribute('data-format', o.format === 'compact' ? 'compact' : 'full');
    el.setAttribute('data-theme', o.theme);
    el.removeAttribute('data-state');
    el.setAttribute('role', 'timer');
    if (o.label) el.setAttribute('aria-label', o.label);
    el.textContent = '';
    this._display = h(o.format === 'compact' ? 'span' : 'div', 'ctw-display');
    this._display.setAttribute('aria-hidden', 'true');
    el.appendChild(this._display);
    // The visual digits are hidden from screen readers; this polite live
    // region carries a sentence that only changes once a minute, so assistive
    // technology is not flooded with an update every second.
    this._said = null;
    this._sr = null;
    if (o.announce !== 'off') {
      this._sr = h('span', 'ctw-sr');
      this._sr.setAttribute('aria-live', 'polite');
      this._sr.setAttribute('aria-atomic', 'true');
      el.appendChild(this._sr);
    }
  }

  _resolveTarget() {
    if (this.options.evergreen) return this._evergreen(false);
    return parseTarget(this.options.to, this.options.timeZone || undefined);
  }

  // Evergreen mode: every visitor gets the same duration from their first
  // visit ("48h from when you arrived"). The start time is kept in
  // localStorage under "ctw:<key>"; without storage it starts on each load.
  _evergreenConfig() {
    const ev = this.options.evergreen;
    const cfg = typeof ev === 'object' && !Array.isArray(ev) ? ev : { duration: ev };
    const duration = parseDuration(cfg.duration);
    if (!duration) throw new TypeError('countdown-timer-widget: invalid evergreen duration "' + cfg.duration + '"');
    return { duration, restart: !!cfg.restart, key: 'ctw:' + (cfg.key || this.el.id || 'evergreen') };
  }

  _evergreen(fresh) {
    const { duration, restart, key } = this._evergreenConfig();
    const storage = store();
    const now = Date.now();
    let start = fresh ? NaN : Number(storage && storage.getItem(key));
    const expired = start + duration <= now;
    if (!start || start > now || (expired && restart)) {
      start = now;
      if (storage) {
        try { storage.setItem(key, String(start)); } catch (e) { /* storage full or blocked */ }
      }
    }
    return start + duration;
  }

  // Evergreen only: forget this visitor's start time and begin again.
  reset() {
    if (!this.options.evergreen) return this;
    this.stop();
    this.target = this._evergreen(true);
    this._done = false;
    this.el.removeAttribute('data-state');
    this._key = null;
    return this.start();
  }

  start() {
    if (this._done) return this;
    running.add(this);
    this.tick();
    schedule();
    return this;
  }

  stop() {
    unregister(this);
    return this;
  }

  remaining() {
    return Math.max(0, this.target - Date.now());
  }

  parts() {
    return breakdown(this.remaining(), this.units);
  }

  tick() {
    const ms = this.target - Date.now();
    if (ms <= 0) {
      this._complete();
      return;
    }
    const parts = this.render(ms);
    if (typeof this.options.onTick === 'function') this.options.onTick(parts, this);
  }

  // Leading units that are zero can be hidden (trim), keeping at least the
  // smallest one.
  _visible(parts) {
    if (!this.options.trim) return this.units;
    let i = 0;
    while (i < this.units.length - 1 && parts[this.units[i]] === 0) i++;
    return this.units.slice(i);
  }

  _label(unit, value) {
    const labels = this.options.labels;
    if (labels && typeof labels === 'object') {
      const custom = labels[unit];
      return Array.isArray(custom) ? custom[value === 1 ? 0 : 1] : custom || '';
    }
    return unitLabel(unit, value, this.locale, labels);
  }

  render(ms) {
    if (ms === undefined) ms = this.remaining();
    const parts = breakdown(ms, this.units);
    const shown = this._visible(parts);
    const o = this.options;
    if (ms > 0) this._say(ms);

    if (o.format === 'compact') {
      this._display.textContent = compact(parts, shown, this.locale);
      return parts;
    }

    const key = shown.join();
    if (key !== this._key) {
      this._key = key;
      this._boxes = {};
      this._display.textContent = '';
      shown.forEach((unit) => {
        const box = h('span', 'ctw-unit');
        box.setAttribute('data-unit', unit);
        const value = h('span', 'ctw-value');
        box.appendChild(value);
        const label = o.labels ? h('span', 'ctw-label') : null;
        if (label) box.appendChild(label);
        this._display.appendChild(box);
        this._boxes[unit] = { value, label, last: null };
      });
    }

    shown.forEach((unit) => {
      const box = this._boxes[unit];
      const text = number(parts[unit], this.locale, o.pad);
      if (text !== box.last) {
        box.value.textContent = text;
        // Small "tick" animation on changed digits (off with reduced motion).
        if (box.last !== null) {
          box.value.classList.remove('ctw-anim');
          void box.value.offsetWidth;
          box.value.classList.add('ctw-anim');
        }
        box.last = text;
      }
      if (box.label) {
        const label = this._label(unit, parts[unit]);
        if (box.label.textContent !== label) box.label.textContent = label;
      }
    });
    return parts;
  }

  _say(ms) {
    if (!this._sr) return;
    const coarse = breakdown(ms, ['days', 'hours', 'minutes']);
    const time = spoken(coarse, this.locale);
    const s = this.options.strings;
    const text = time ? s.remaining.replace('{time}', time) : s.lessThanMinute;
    if (text !== this._said) {
      this._said = text;
      this._sr.textContent = text;
    }
  }

  _complete() {
    if (this._done) return;
    this._done = true;
    unregister(this);
    const o = this.options;
    this.render(0);
    this.el.setAttribute('data-state', 'complete');
    if (o.completeMessage) {
      const message = h('p', 'ctw-message');
      message.textContent = o.completeMessage;
      this._display.textContent = '';
      this._key = null;
      this._display.appendChild(message);
    }
    if (this._sr) this._sr.textContent = o.completeMessage || o.strings.complete;
    this.el.dispatchEvent(new window.CustomEvent('countdown:complete', { bubbles: true, detail: { countdown: this } }));
    if (typeof o.onComplete === 'function') o.onComplete(this);
    // An evergreen timer with restart: true begins a new period right away.
    if (o.evergreen && this._evergreenConfig().restart && this._done) this.reset();
  }

  // Change options (for example a new target) and start again.
  update(options) {
    this.stop();
    const strings = { ...this.options.strings, ...(options && options.strings) };
    this.options = { ...this.options, ...options, strings };
    this._setup();
    if (this.options.autoStart) this.start();
    else this.render();
    return this;
  }

  // Stop and put the element back the way it was.
  destroy() {
    this.stop();
    instances.delete(this.el);
    const el = this.el;
    this._attrs.forEach(([name, value]) => {
      if (value === null) el.removeAttribute(name);
      else el.setAttribute(name, value);
    });
    el.innerHTML = this._original;
  }
}

export function createCountdown(element, options) {
  return new Countdown(element, options);
}

const truthy = (v) => v !== undefined && v !== 'false' && v !== '0';

// Reads options from data attributes:
//   <div data-countdown="2027-01-01T00:00" data-time-zone="Asia/Karachi"
//        data-format="compact" data-units="days,hours,minutes"
//        data-complete-message="We are live!"></div>
export function optionsFromData(el) {
  const d = el.dataset;
  const o = {};
  if (d.countdown) o.to = d.countdown;
  ['timeZone', 'format', 'locale', 'completeMessage', 'theme', 'label', 'announce'].forEach((k) => {
    if (d[k] !== undefined) o[k] = d[k];
  });
  if (d.units) o.units = d.units.split(/[\s,]+/);
  if (d.labels !== undefined) o.labels = d.labels === 'false' || d.labels === 'none' ? false : d.labels;
  if (d.pad !== undefined) o.pad = truthy(d.pad);
  if (d.trim !== undefined) o.trim = truthy(d.trim);
  if (d.evergreen) {
    o.evergreen = { duration: d.evergreen, key: d.evergreenKey, restart: truthy(d.evergreenRestart) };
  }
  return o;
}

// Starts a countdown for every [data-countdown] element inside `root`
// (default: the whole document) that does not have one yet. Options passed
// here are defaults; data attributes win. Returns the instances.
export function autoInit(root, defaults) {
  const scope = root || document;
  const nodes = Array.from(scope.querySelectorAll('[data-countdown]'));
  if (scope.matches && scope.matches('[data-countdown]')) nodes.unshift(scope);
  const out = [];
  nodes.forEach((el) => {
    const existing = instances.get(el);
    if (existing) {
      out.push(existing);
      return;
    }
    try {
      out.push(new Countdown(el, { ...defaults, ...optionsFromData(el) }));
    } catch (err) {
      // One bad element should not stop the others.
      if (typeof console !== 'undefined') console.warn(err.message, el);
    }
  });
  return out;
}

export default { Countdown, createCountdown, autoInit, parseTarget, parseDuration };
