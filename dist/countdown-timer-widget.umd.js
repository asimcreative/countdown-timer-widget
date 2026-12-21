/*! countdown-timer-widget v1.0.1 | MIT License | (c) 2026 Muhammad Asim Saleem | https://github.com/asimcreative/countdown-timer-widget */
(function (root, factory) {
  if (typeof exports === 'object' && typeof module !== 'undefined') module.exports = factory();
  else if (typeof define === 'function' && define.amd) define(factory);
  else (root = typeof globalThis !== 'undefined' ? globalThis : root || self).CountdownTimerWidget = factory();
})(this, function () {
var __lib = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // umd-entry.js
  var umd_entry_exports = {};
  __export(umd_entry_exports, {
    default: () => umd_entry_default
  });

  // src/styles.js
  var dark = "--ctw-bg:#151b26;--ctw-fg:#eef2f7;--ctw-muted:#a3adbd;--ctw-border:rgba(255,255,255,.12);--ctw-accent:#4ade80;color-scheme:dark";
  var css = `
.ctw{--ctw-bg:#fff;--ctw-fg:#111827;--ctw-muted:#6b7280;--ctw-border:rgba(17,24,39,.14);--ctw-accent:#15803d;--ctw-radius:12px;--ctw-gap:10px;--ctw-size:2.25rem;--ctw-box:4.75rem;display:inline-block;max-width:100%;color:var(--ctw-fg);font-family:var(--ctw-font,inherit);line-height:1.2}
.ctw[data-theme=dark]{${dark}}
@media (prefers-color-scheme:dark){.ctw[data-theme=auto]{${dark}}}
.ctw-display{display:flex;flex-wrap:wrap;gap:var(--ctw-gap)}
.ctw-unit{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:var(--ctw-box);padding:.75rem .6rem .6rem;background:var(--ctw-bg);border:1px solid var(--ctw-border);border-radius:var(--ctw-radius)}
.ctw-value{display:block;font-size:var(--ctw-size);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.ctw-label{display:block;margin-top:.4rem;font-size:.75rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ctw-muted)}
.ctw:is(:lang(ar),:lang(fa),:lang(ur),:lang(ps),:lang(sd)) .ctw-label{letter-spacing:0;text-transform:none;font-size:.85rem}
.ctw[data-format=compact] .ctw-display{display:inline;font-size:var(--ctw-compact-size,1em);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.ctw-message{margin:0;font-weight:700;color:var(--ctw-accent)}
.ctw[data-state=complete] .ctw-unit{opacity:.55}
.ctw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.ctw-anim{animation:ctw-pop .35s cubic-bezier(.2,.8,.2,1)}
@keyframes ctw-pop{from{opacity:.3;transform:translateY(-.2em)}}
@media (max-width:420px){.ctw{--ctw-size:1.75rem;--ctw-box:3.9rem;--ctw-gap:6px}}
@media (prefers-reduced-motion:reduce){.ctw-anim{animation:none}}
`;

  // src/time.js
  var LOCAL = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;
  var HAS_OFFSET = /(?:Z|[+-]\d{2}:?\d{2})$/i;
  var formatters = {};
  function formatter(timeZone) {
    if (!formatters[timeZone]) {
      formatters[timeZone] = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    }
    return formatters[timeZone];
  }
  function zoneOffset(utcMs, timeZone) {
    const parts = {};
    formatter(timeZone).formatToParts(new Date(utcMs)).forEach((p) => {
      parts[p.type] = p.value;
    });
    const wall = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
    return wall - Math.floor(utcMs / 1e3) * 1e3;
  }
  function zonedTimeToUtc(y, mo, d, h2, mi, s, timeZone) {
    const wall = Date.UTC(y, mo - 1, d, h2, mi, s);
    const first = wall - zoneOffset(wall, timeZone);
    const second = wall - zoneOffset(first, timeZone);
    if (second + zoneOffset(second, timeZone) === wall) return second;
    return Math.max(first, second);
  }
  function parseTarget(to, timeZone) {
    let ms = NaN;
    if (to instanceof Date) ms = to.getTime();
    else if (typeof to === "number") ms = to;
    else if (typeof to === "string") {
      const text = to.trim();
      const m = LOCAL.exec(text);
      if (m && !HAS_OFFSET.test(text)) {
        const v = m.slice(1).map((x) => x === void 0 ? 0 : Number(x));
        const daysInMonth = new Date(Date.UTC(v[0], v[1], 0)).getUTCDate();
        const valid = v[1] >= 1 && v[1] <= 12 && v[2] >= 1 && v[2] <= daysInMonth && v[3] <= 23 && v[4] <= 59 && v[5] <= 59;
        ms = !valid ? NaN : timeZone ? zonedTimeToUtc(v[0], v[1], v[2], v[3], v[4], v[5], timeZone) : new Date(v[0], v[1] - 1, v[2], v[3], v[4], v[5]).getTime();
      } else {
        ms = Date.parse(text);
      }
    }
    if (!isFinite(ms)) throw new TypeError('countdown-timer-widget: invalid target date "' + to + '"');
    return ms;
  }
  var UNIT_MS = { w: 6048e5, d: 864e5, h: 36e5, m: 6e4, s: 1e3 };
  function parseDuration(input) {
    if (typeof input === "number") return input > 0 ? input : NaN;
    const text = String(input || "").trim().toLowerCase();
    if (/^\d+$/.test(text)) return Number(text);
    const re = /(\d+(?:\.\d+)?)\s*([wdhms])/g;
    let total = 0;
    let used = "";
    let m;
    while (m = re.exec(text)) {
      total += parseFloat(m[1]) * UNIT_MS[m[2]];
      used += m[0];
    }
    return total > 0 && used.replace(/\s/g, "") === text.replace(/\s/g, "") ? total : NaN;
  }
  var UNITS = ["days", "hours", "minutes", "seconds"];
  var SECONDS = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };
  function breakdown(ms, units) {
    const list = UNITS.filter((u) => !units || units.indexOf(u) > -1);
    let left = Math.max(0, Math.ceil(ms / 1e3));
    const parts = { total: Math.max(0, ms) };
    list.forEach((unit) => {
      parts[unit] = Math.floor(left / SECONDS[unit]);
      left -= parts[unit] * SECONDS[unit];
    });
    return parts;
  }

  // src/format.js
  var SINGULAR = { days: "day", hours: "hour", minutes: "minute", seconds: "second" };
  var EN = {
    days: ["day", "days", "d"],
    hours: ["hour", "hours", "h"],
    minutes: ["minute", "minutes", "m"],
    seconds: ["second", "seconds", "s"]
  };
  var cache = {};
  function nf(locale, opts) {
    const key = locale + JSON.stringify(opts);
    if (!cache[key]) cache[key] = new Intl.NumberFormat(locale || void 0, opts);
    return cache[key];
  }
  function unitFormat(unit, locale, display) {
    return nf(locale, { style: "unit", unit: SINGULAR[unit], unitDisplay: display });
  }
  function fallbackLabel(unit, value, display) {
    const en = EN[unit];
    return display === "narrow" ? en[2] : value === 1 ? en[0] : en[1];
  }
  function number(value, locale, pad) {
    return nf(locale, { minimumIntegerDigits: pad ? 2 : 1, useGrouping: false }).format(value);
  }
  function unitLabel(unit, value, locale, display) {
    try {
      const label = unitFormat(unit, locale, display).formatToParts(value).filter((p) => p.type === "unit").map((p) => p.value).join("").trim();
      if (label) return label;
    } catch (e) {
    }
    return fallbackLabel(unit, value, display);
  }
  function formatUnit(unit, value, locale, display) {
    try {
      return unitFormat(unit, locale, display).format(value);
    } catch (e) {
      return value + (display === "narrow" ? "" : " ") + fallbackLabel(unit, value, display);
    }
  }
  function compact(parts, units, locale) {
    const out = [];
    if (units.indexOf("days") > -1) out.push(formatUnit("days", parts.days, locale, "narrow"));
    const clock2 = ["hours", "minutes", "seconds"].filter((u) => units.indexOf(u) > -1).map((u) => number(parts[u], locale, true));
    if (clock2.length) out.push(clock2.join(":"));
    return out.join(" ");
  }
  function spoken(parts, locale) {
    const items = ["days", "hours", "minutes"].filter((u) => parts[u] > 0).map((u) => formatUnit(u, parts[u], locale, "long"));
    if (!items.length) return "";
    try {
      return new Intl.ListFormat(locale || void 0, { style: "long", type: "conjunction" }).format(items);
    } catch (e) {
      return items.join(", ");
    }
  }

  // src/index.js
  var DEFAULTS = {
    to: null,
    timeZone: "",
    format: "full",
    units: UNITS,
    labels: "long",
    locale: "",
    pad: true,
    trim: false,
    completeMessage: "",
    evergreen: null,
    theme: "auto",
    label: "",
    announce: "minute",
    strings: {
      remaining: "{time} remaining",
      lessThanMinute: "Less than a minute remaining",
      complete: "Countdown finished"
    },
    autoStart: true,
    injectStyles: true,
    nonce: "",
    onTick: null,
    onComplete: null
  };
  var ATTRS = ["class", "data-format", "data-theme", "data-state", "role", "aria-label"];
  var instances = /* @__PURE__ */ new WeakMap();
  var running = /* @__PURE__ */ new Set();
  var clock = null;
  function schedule() {
    if (clock || !running.size) return;
    clock = setTimeout(() => {
      clock = null;
      running.forEach((c) => {
        try {
          c.tick();
        } catch (err) {
          setTimeout(() => {
            throw err;
          });
        }
      });
      schedule();
    }, 1e3 - Date.now() % 1e3 + 5);
  }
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
    if (document.getElementById("ctw-css")) return;
    const style = document.createElement("style");
    style.id = "ctw-css";
    if (nonce) style.setAttribute("nonce", nonce);
    style.textContent = css;
    document.head.appendChild(style);
  }
  var Countdown = class {
    constructor(element, options) {
      const el = typeof element === "string" ? document.querySelector(element) : element;
      if (!el || el.nodeType !== 1) throw new TypeError("countdown-timer-widget: element not found");
      const existing = instances.get(el);
      if (existing) existing.destroy();
      this.el = el;
      this.options = { ...DEFAULTS, ...options };
      this.options.strings = { ...DEFAULTS.strings, ...options && options.strings };
      this._original = el.innerHTML;
      this._attrs = ATTRS.map((name) => [name, el.getAttribute(name)]);
      this._setup();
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
      const langEl = el.closest("[lang]");
      this.locale = o.locale || langEl && langEl.getAttribute("lang") || void 0;
      this.units = UNITS.filter((u) => o.units.indexOf(u) > -1);
      if (!this.units.length) this.units = UNITS.slice();
      this.target = this._resolveTarget();
      this._done = false;
      this._key = null;
      el.classList.add("ctw");
      el.setAttribute("data-format", o.format === "compact" ? "compact" : "full");
      el.setAttribute("data-theme", o.theme);
      el.removeAttribute("data-state");
      el.setAttribute("role", "timer");
      if (o.label) el.setAttribute("aria-label", o.label);
      el.textContent = "";
      this._display = h(o.format === "compact" ? "span" : "div", "ctw-display");
      this._display.setAttribute("aria-hidden", "true");
      el.appendChild(this._display);
      this._said = null;
      this._sr = null;
      if (o.announce !== "off") {
        this._sr = h("span", "ctw-sr");
        this._sr.setAttribute("aria-live", "polite");
        this._sr.setAttribute("aria-atomic", "true");
        el.appendChild(this._sr);
      }
    }
    _resolveTarget() {
      if (this.options.evergreen) return this._evergreen(false);
      return parseTarget(this.options.to, this.options.timeZone || void 0);
    }
    // Evergreen mode: every visitor gets the same duration from their first
    // visit ("48h from when you arrived"). The start time is kept in
    // localStorage under "ctw:<key>"; without storage it starts on each load.
    _evergreenConfig() {
      const ev = this.options.evergreen;
      const cfg = typeof ev === "object" && !Array.isArray(ev) ? ev : { duration: ev };
      const duration = parseDuration(cfg.duration);
      if (!duration) throw new TypeError('countdown-timer-widget: invalid evergreen duration "' + cfg.duration + '"');
      return { duration, restart: !!cfg.restart, key: "ctw:" + (cfg.key || this.el.id || "evergreen") };
    }
    _evergreen(fresh) {
      const { duration, restart, key } = this._evergreenConfig();
      const storage = store();
      const now = Date.now();
      let start = fresh ? NaN : Number(storage && storage.getItem(key));
      const expired = start + duration <= now;
      if (!start || start > now || expired && restart) {
        start = now;
        if (storage) {
          try {
            storage.setItem(key, String(start));
          } catch (e) {
          }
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
      this.el.removeAttribute("data-state");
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
      if (typeof this.options.onTick === "function") this.options.onTick(parts, this);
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
      if (labels && typeof labels === "object") {
        const custom = labels[unit];
        return Array.isArray(custom) ? custom[value === 1 ? 0 : 1] : custom || "";
      }
      return unitLabel(unit, value, this.locale, labels);
    }
    render(ms) {
      if (ms === void 0) ms = this.remaining();
      const parts = breakdown(ms, this.units);
      const shown = this._visible(parts);
      const o = this.options;
      if (ms > 0) this._say(ms);
      if (o.format === "compact") {
        this._display.textContent = compact(parts, shown, this.locale);
        return parts;
      }
      const key = shown.join();
      if (key !== this._key) {
        this._key = key;
        this._boxes = {};
        this._display.textContent = "";
        shown.forEach((unit) => {
          const box = h("span", "ctw-unit");
          box.setAttribute("data-unit", unit);
          const value = h("span", "ctw-value");
          box.appendChild(value);
          const label = o.labels ? h("span", "ctw-label") : null;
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
          if (box.last !== null) {
            box.value.classList.remove("ctw-anim");
            void box.value.offsetWidth;
            box.value.classList.add("ctw-anim");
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
      const coarse = breakdown(ms, ["days", "hours", "minutes"]);
      const time = spoken(coarse, this.locale);
      const s = this.options.strings;
      const text = time ? s.remaining.replace("{time}", time) : s.lessThanMinute;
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
      this.el.setAttribute("data-state", "complete");
      if (o.completeMessage) {
        const message = h("p", "ctw-message");
        message.textContent = o.completeMessage;
        this._display.textContent = "";
        this._key = null;
        this._display.appendChild(message);
      }
      if (this._sr) this._sr.textContent = o.completeMessage || o.strings.complete;
      this.el.dispatchEvent(new window.CustomEvent("countdown:complete", { bubbles: true, detail: { countdown: this } }));
      if (typeof o.onComplete === "function") o.onComplete(this);
      if (o.evergreen && this._evergreenConfig().restart && this._done) this.reset();
    }
    // Change options (for example a new target) and start again.
    update(options) {
      this.stop();
      const strings = { ...this.options.strings, ...options && options.strings };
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
  };
  function createCountdown(element, options) {
    return new Countdown(element, options);
  }
  var truthy = (v) => v !== void 0 && v !== "false" && v !== "0";
  function optionsFromData(el) {
    const d = el.dataset;
    const o = {};
    if (d.countdown) o.to = d.countdown;
    ["timeZone", "format", "locale", "completeMessage", "theme", "label", "announce"].forEach((k) => {
      if (d[k] !== void 0) o[k] = d[k];
    });
    if (d.units) o.units = d.units.split(/[\s,]+/);
    if (d.labels !== void 0) o.labels = d.labels === "false" || d.labels === "none" ? false : d.labels;
    if (d.pad !== void 0) o.pad = truthy(d.pad);
    if (d.trim !== void 0) o.trim = truthy(d.trim);
    if (d.evergreen) {
      o.evergreen = { duration: d.evergreen, key: d.evergreenKey, restart: truthy(d.evergreenRestart) };
    }
    return o;
  }
  function autoInit(root, defaults) {
    const scope = root || document;
    const nodes = Array.from(scope.querySelectorAll("[data-countdown]"));
    if (scope.matches && scope.matches("[data-countdown]")) nodes.unshift(scope);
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
        if (typeof console !== "undefined") console.warn(err.message, el);
      }
    });
    return out;
  }
  var src_default = { Countdown, createCountdown, autoInit, parseTarget, parseDuration };

  // umd-entry.js
  src_default.default = src_default;
  if (typeof document !== "undefined" && document.querySelectorAll) {
    const tag = document.currentScript;
    if (!(tag && tag.hasAttribute("data-manual"))) {
      const run = () => src_default.autoInit();
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
      else run();
    }
  }
  var umd_entry_default = src_default;
  return __toCommonJS(umd_entry_exports);
})();
return __lib.default;
});
