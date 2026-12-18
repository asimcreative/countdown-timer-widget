// Turning "2027-01-01T00:00" plus an IANA time zone into an exact instant,
// using only Intl.DateTimeFormat (no time zone database to ship).

const LOCAL = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;
const HAS_OFFSET = /(?:Z|[+-]\d{2}:?\d{2})$/i;

const formatters = {};

function formatter(timeZone) {
  if (!formatters[timeZone]) {
    // Throws a RangeError for unknown zones, which is what we want.
    formatters[timeZone] = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }
  return formatters[timeZone];
}

// Offset of `timeZone` from UTC at the instant `utcMs`, in ms.
// Asia/Karachi gives +5 h, America/New_York gives -5 h or -4 h.
export function zoneOffset(utcMs, timeZone) {
  const parts = {};
  formatter(timeZone).formatToParts(new Date(utcMs)).forEach((p) => { parts[p.type] = p.value; });
  const wall = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return wall - Math.floor(utcMs / 1000) * 1000;
}

// The UTC instant at which the wall clock in `timeZone` shows the given
// date and time. Two passes handle offsets that change around DST. A time
// that does not exist (skipped when clocks go forward) moves forward by the
// size of the gap, so 02:30 on a spring-forward night becomes 03:30.
export function zonedTimeToUtc(y, mo, d, h, mi, s, timeZone) {
  const wall = Date.UTC(y, mo - 1, d, h, mi, s);
  const first = wall - zoneOffset(wall, timeZone);
  const second = wall - zoneOffset(first, timeZone);
  if (second + zoneOffset(second, timeZone) === wall) return second;
  return Math.max(first, second);
}

// Accepts a Date, a timestamp in ms, an ISO string with an offset
// ("2027-01-01T00:00:00Z", "...+05:00"), or a wall-clock string
// ("2027-01-01", "2027-01-01T18:30") read in `timeZone` (or the visitor's
// own zone when there is none). Returns ms since the epoch.
export function parseTarget(to, timeZone) {
  let ms = NaN;
  if (to instanceof Date) ms = to.getTime();
  else if (typeof to === 'number') ms = to;
  else if (typeof to === 'string') {
    const text = to.trim();
    const m = LOCAL.exec(text);
    if (m && !HAS_OFFSET.test(text)) {
      const v = m.slice(1).map((x) => (x === undefined ? 0 : Number(x)));
      // Date.UTC and new Date() roll "2027-02-30" over to 2 March and
      // "24:00" over to the next day; a typo like that must not silently
      // count down to the wrong moment.
      const daysInMonth = new Date(Date.UTC(v[0], v[1], 0)).getUTCDate();
      const valid = v[1] >= 1 && v[1] <= 12 && v[2] >= 1 && v[2] <= daysInMonth && v[3] <= 23 && v[4] <= 59 && v[5] <= 59;
      ms = !valid ? NaN : timeZone
        ? zonedTimeToUtc(v[0], v[1], v[2], v[3], v[4], v[5], timeZone)
        : new Date(v[0], v[1] - 1, v[2], v[3], v[4], v[5]).getTime();
    } else {
      ms = Date.parse(text);
    }
  }
  if (!isFinite(ms)) throw new TypeError('countdown-timer-widget: invalid target date "' + to + '"');
  return ms;
}

const UNIT_MS = { w: 604800000, d: 86400000, h: 3600000, m: 60000, s: 1000 };

// Evergreen durations: a number of ms, or text such as "48h", "2d 6h",
// "1d12h30m" or "90m". Returns ms.
export function parseDuration(input) {
  if (typeof input === 'number') return input > 0 ? input : NaN;
  const text = String(input || '').trim().toLowerCase();
  if (/^\d+$/.test(text)) return Number(text);
  const re = /(\d+(?:\.\d+)?)\s*([wdhms])/g;
  let total = 0;
  let used = '';
  let m;
  while ((m = re.exec(text))) {
    total += parseFloat(m[1]) * UNIT_MS[m[2]];
    used += m[0];
  }
  // Reject anything that is not made only of number + unit pairs.
  return total > 0 && used.replace(/\s/g, '') === text.replace(/\s/g, '') ? total : NaN;
}

export const UNITS = ['days', 'hours', 'minutes', 'seconds'];
const SECONDS = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

// Splits the time left into the requested units. Seconds are rounded up so
// the display reaches 0 exactly when the countdown ends. The largest unit
// shown absorbs everything above it: with ['hours', 'minutes'], 1 day and
// 2 hours is 26 hours.
export function breakdown(ms, units) {
  const list = UNITS.filter((u) => !units || units.indexOf(u) > -1);
  let left = Math.max(0, Math.ceil(ms / 1000));
  const parts = { total: Math.max(0, ms) };
  list.forEach((unit) => {
    parts[unit] = Math.floor(left / SECONDS[unit]);
    left -= parts[unit] * SECONDS[unit];
  });
  return parts;
}
