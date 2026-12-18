import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTarget, parseDuration, breakdown, zoneOffset } from '../src/time.js';

const iso = (ms) => new Date(ms).toISOString();

test('reads wall-clock targets in an IANA time zone', () => {
  assert.equal(iso(parseTarget('2027-01-01T00:00', 'Asia/Karachi')), '2026-12-31T19:00:00.000Z');
  assert.equal(iso(parseTarget('2027-01-01', 'Asia/Kolkata')), '2026-12-31T18:30:00.000Z');
  assert.equal(iso(parseTarget('2027-01-01 09:15:30', 'Asia/Kathmandu')), '2027-01-01T03:30:30.000Z');
  assert.equal(iso(parseTarget('2027-06-01T12:00', 'UTC')), '2027-06-01T12:00:00.000Z');
});

test('follows daylight saving time', () => {
  assert.equal(iso(parseTarget('2027-01-15T12:00', 'America/New_York')), '2027-01-15T17:00:00.000Z');
  assert.equal(iso(parseTarget('2027-07-15T12:00', 'America/New_York')), '2027-07-15T16:00:00.000Z');
  assert.equal(iso(parseTarget('2027-07-15T12:00', 'Europe/London')), '2027-07-15T11:00:00.000Z');
});

test('moves times skipped by a spring-forward change ahead by the gap', () => {
  // 02:30 does not exist in New York on 14 March 2027; it becomes 03:30 EDT.
  assert.equal(iso(parseTarget('2027-03-14T02:30', 'America/New_York')), '2027-03-14T07:30:00.000Z');
  // Ambiguous 01:30 on the fall-back night resolves to the first one (EDT).
  assert.equal(iso(parseTarget('2027-11-07T01:30', 'America/New_York')), '2027-11-07T05:30:00.000Z');
});

test('zoneOffset reports the offset in ms', () => {
  assert.equal(zoneOffset(Date.UTC(2027, 0, 1), 'Asia/Karachi'), 5 * 3600000);
  assert.equal(zoneOffset(Date.UTC(2027, 0, 1), 'America/St_Johns'), -3.5 * 3600000);
});

test('strings with an offset, Dates and timestamps ignore the time zone', () => {
  assert.equal(iso(parseTarget('2027-01-01T00:00:00Z', 'Asia/Karachi')), '2027-01-01T00:00:00.000Z');
  assert.equal(iso(parseTarget('2027-01-01T00:00:00+05:00', 'America/New_York')), '2026-12-31T19:00:00.000Z');
  assert.equal(parseTarget(new Date(1234567890000)), 1234567890000);
  assert.equal(parseTarget(42), 42);
});

test('without a time zone, wall-clock strings use the local zone', () => {
  assert.equal(parseTarget('2027-05-06T07:08:09'), new Date(2027, 4, 6, 7, 8, 9).getTime());
});

test('rejects invalid targets and zones', () => {
  assert.throws(() => parseTarget('next tuesday'), TypeError);
  assert.throws(() => parseTarget(null), TypeError);
  assert.throws(() => parseTarget('2027-01-01T00:00', 'Mars/Olympus_Mons'), RangeError);
});

test('rejects wall-clock dates and times that do not exist instead of rolling them over', () => {
  for (const bad of ['2027-02-29', '2027-02-30T10:00', '2027-04-31', '2027-13-01', '2027-00-10', '2027-01-00', '2027-01-01T24:00', '2027-01-01T10:60', '2027-01-01T10:00:60']) {
    assert.throws(() => parseTarget(bad, 'UTC'), TypeError, bad);
    assert.throws(() => parseTarget(bad), TypeError, bad);
  }
  // Leap day in a leap year and the last moment of a day are fine.
  assert.equal(iso(parseTarget('2028-02-29T23:59:59', 'UTC')), '2028-02-29T23:59:59.000Z');
});

test('parses evergreen durations', () => {
  assert.equal(parseDuration('48h'), 48 * 3600000);
  assert.equal(parseDuration('2d 6h'), 54 * 3600000);
  assert.equal(parseDuration('1d12h30m'), (36 * 60 + 30) * 60000);
  assert.equal(parseDuration('90m'), 5400000);
  assert.equal(parseDuration('1w'), 7 * 86400000);
  assert.equal(parseDuration('45s'), 45000);
  assert.equal(parseDuration(1500), 1500);
  assert.equal(parseDuration('1500'), 1500);
  assert.ok(Number.isNaN(parseDuration('soon')));
  assert.ok(Number.isNaN(parseDuration('5x')));
  assert.ok(Number.isNaN(parseDuration(0)));
});

test('breaks time down into units, rounding seconds up', () => {
  const ms = ((1 * 24 + 2) * 3600 + 3 * 60 + 4) * 1000;
  assert.deepEqual(breakdown(ms), { total: ms, days: 1, hours: 2, minutes: 3, seconds: 4 });
  assert.deepEqual(breakdown(ms - 400), { total: ms - 400, days: 1, hours: 2, minutes: 3, seconds: 4 });
  assert.deepEqual(breakdown(-5), { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test('the largest unit shown absorbs the rest', () => {
  const ms = ((1 * 24 + 2) * 3600 + 3 * 60 + 4) * 1000;
  assert.deepEqual(breakdown(ms, ['hours', 'minutes']), { total: ms, hours: 26, minutes: 3 });
  assert.deepEqual(breakdown(ms, ['minutes', 'seconds']), { total: ms, minutes: 1563, seconds: 4 });
});
