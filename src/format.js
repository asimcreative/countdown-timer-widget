// Locale-aware numbers and unit names through Intl, so "days" becomes
// "Tage", "jours" or "دن" without shipping any translations. English is the
// fallback for old engines without unit formatting.

const SINGULAR = { days: 'day', hours: 'hour', minutes: 'minute', seconds: 'second' };
const EN = {
  days: ['day', 'days', 'd'],
  hours: ['hour', 'hours', 'h'],
  minutes: ['minute', 'minutes', 'm'],
  seconds: ['second', 'seconds', 's'],
};

const cache = {};

function nf(locale, opts) {
  const key = locale + JSON.stringify(opts);
  if (!cache[key]) cache[key] = new Intl.NumberFormat(locale || undefined, opts);
  return cache[key];
}

function unitFormat(unit, locale, display) {
  return nf(locale, { style: 'unit', unit: SINGULAR[unit], unitDisplay: display });
}

function fallbackLabel(unit, value, display) {
  const en = EN[unit];
  return display === 'narrow' ? en[2] : value === 1 ? en[0] : en[1];
}

// Number with optional two-digit padding, in the locale's digits.
export function number(value, locale, pad) {
  return nf(locale, { minimumIntegerDigits: pad ? 2 : 1, useGrouping: false }).format(value);
}

// The unit name that goes with a value: "day" / "days", "hrs", "دن".
export function unitLabel(unit, value, locale, display) {
  try {
    const label = unitFormat(unit, locale, display)
      .formatToParts(value)
      .filter((p) => p.type === 'unit')
      .map((p) => p.value)
      .join('')
      .trim();
    if (label) return label;
  } catch (e) { /* no Intl unit support */ }
  return fallbackLabel(unit, value, display);
}

// Value and unit together: "2 days", "2d".
export function formatUnit(unit, value, locale, display) {
  try {
    return unitFormat(unit, locale, display).format(value);
  } catch (e) {
    return value + (display === 'narrow' ? '' : ' ') + fallbackLabel(unit, value, display);
  }
}

// Compact single-line form: "2d 03:04:05", or "26:04:05" without days.
export function compact(parts, units, locale) {
  const out = [];
  if (units.indexOf('days') > -1) out.push(formatUnit('days', parts.days, locale, 'narrow'));
  const clock = ['hours', 'minutes', 'seconds']
    .filter((u) => units.indexOf(u) > -1)
    .map((u) => number(parts[u], locale, true));
  if (clock.length) out.push(clock.join(':'));
  return out.join(' ');
}

// Sentence for screen readers: "2 days, 3 hours and 4 minutes".
// Seconds are left out on purpose; announcements happen once a minute.
export function spoken(parts, locale) {
  const items = ['days', 'hours', 'minutes']
    .filter((u) => parts[u] > 0)
    .map((u) => formatUnit(u, parts[u], locale, 'long'));
  if (!items.length) return '';
  try {
    return new Intl.ListFormat(locale || undefined, { style: 'long', type: 'conjunction' }).format(items);
  } catch (e) {
    return items.join(', ');
  }
}
