// Keeps the published builds and the TypeScript declarations in step with
// the source API.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { setupDom } from './dom.js';

const require = createRequire(import.meta.url);
const exportsList = ['Countdown', 'createCountdown', 'autoInit', 'parseTarget', 'parseDuration'];
const methods = ['start', 'stop', 'remaining', 'parts', 'tick', 'render', 'update', 'reset', 'destroy'];

test('the ESM build has the same exports as the source', async () => {
  const mod = await import('../dist/countdown-timer-widget.mjs');
  for (const name of exportsList) assert.equal(typeof mod[name], 'function', name);
  for (const name of exportsList) assert.equal(mod.default[name], mod[name], name);
});

test('the UMD build works with require() and auto-initialises the page', async () => {
  setupDom('<div id="t" data-countdown="2099-01-01T00:00:00Z" data-format="compact"></div>');
  // Like a script at the end of <body>: the document has been parsed.
  await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const api = require('../dist/countdown-timer-widget.umd.js');
  for (const name of exportsList) assert.equal(typeof api[name], 'function', name);
  const instance = api.Countdown.get(document.getElementById('t'));
  assert.ok(instance, 'data-countdown element was started');
  for (const m of methods) assert.equal(typeof instance[m], 'function', m);
  instance.destroy();
  // The minified copy would auto-start the element again and keep a real
  // timer running, so take it out of the page first.
  document.getElementById('t').remove();
  const min = require('../dist/countdown-timer-widget.min.js');
  assert.equal(typeof min.autoInit, 'function');
});

test('the type declarations cover every export and method', () => {
  const dts = readFileSync(new URL('../types/index.d.ts', import.meta.url), 'utf8');
  for (const name of exportsList) assert.match(dts, new RegExp(`(class|function) ${name}\\b`), name);
  for (const m of methods) assert.match(dts, new RegExp(`\\b${m}\\(`), m);
});
