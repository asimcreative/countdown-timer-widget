import { test } from 'node:test';
import assert from 'node:assert/strict';
import { number, unitLabel, formatUnit, compact, spoken } from '../src/format.js';

const all = ['days', 'hours', 'minutes', 'seconds'];

test('pads numbers in the locale', () => {
  assert.equal(number(7, 'en', true), '07');
  assert.equal(number(7, 'en', false), '7');
  assert.equal(number(123, 'en', true), '123');
});

test('unit labels follow plural rules and display width', () => {
  assert.equal(unitLabel('days', 1, 'en', 'long'), 'day');
  assert.equal(unitLabel('days', 2, 'en', 'long'), 'days');
  assert.equal(unitLabel('hours', 2, 'en', 'short'), 'hr');
  assert.equal(unitLabel('days', 2, 'de', 'long'), 'Tage');
  assert.equal(unitLabel('minutes', 5, 'ur', 'long'), 'منٹ');
});

test('formats a value with its unit', () => {
  assert.equal(formatUnit('days', 2, 'en', 'narrow'), '2d');
  assert.equal(formatUnit('hours', 1, 'en', 'long'), '1 hour');
});

test('compact format', () => {
  const p = { days: 2, hours: 3, minutes: 4, seconds: 5 };
  assert.equal(compact(p, all, 'en'), '2d 03:04:05');
  assert.equal(compact({ hours: 51, minutes: 4, seconds: 5 }, ['hours', 'minutes', 'seconds'], 'en'), '51:04:05');
  assert.equal(compact({ days: 9 }, ['days'], 'en'), '9d');
});

test('spoken sentence leaves out seconds and empty units', () => {
  assert.equal(spoken({ days: 2, hours: 3, minutes: 4, seconds: 5 }, 'en'), '2 days, 3 hours, and 4 minutes');
  assert.equal(spoken({ days: 0, hours: 1, minutes: 0 }, 'en'), '1 hour');
  assert.equal(spoken({ days: 0, hours: 0, minutes: 0, seconds: 30 }, 'en'), '');
  assert.match(spoken({ days: 1, hours: 2, minutes: 0 }, 'ur'), /دن/);
});
