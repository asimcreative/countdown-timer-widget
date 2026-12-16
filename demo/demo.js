// countdown-timer-widget demo page. Uses the UMD build
// (window.CountdownTimerWidget), loaded with data-manual so the page can
// set a few options before starting the data attribute countdowns.
(function () {
  'use strict';

  var W = window.CountdownTimerWidget;
  var $ = function (sel) { return document.querySelector(sel); };
  var theme = function () { return window.demoTheme(); };

  // Urdu example: same options as its data attributes, plus Urdu sentences
  // for the live region (strings cannot be set from attributes).
  new W.Countdown('#urdu-countdown', {
    to: '2027-03-23T00:00',
    timeZone: 'Asia/Karachi',
    label: 'یومِ پاکستان میں باقی وقت',
    completeMessage: 'یومِ پاکستان مبارک!',
    theme: theme(),
    strings: {
      remaining: '{time} باقی ہیں',
      lessThanMinute: 'ایک منٹ سے کم وقت باقی ہے',
      complete: 'یومِ پاکستان مبارک!',
    },
  });

  // Everything else with data-countdown.
  W.autoInit(document, { theme: theme() });

  // Show what the hero's live region currently says.
  var heroLive = $('#hero-countdown .ctw-sr');
  var heard = $('#heard');
  function showHeard() { heard.textContent = heroLive.textContent; }
  showHeard();
  new MutationObserver(showHeard).observe(heroLive, { childList: true, characterData: true, subtree: true });

  // Keep every widget in the page theme.
  document.addEventListener('demo:theme', function () {
    document.querySelectorAll('.ctw').forEach(function (el) { el.setAttribute('data-theme', theme()); });
  });

  $('#flash-reset').addEventListener('click', function () {
    W.Countdown.get($('#flash')).reset();
    window.demoAnnounce('Flash sale timer reset to two hours');
  });

  // Short demo with onComplete.
  var note = $('#done-note');
  $('#short-start').addEventListener('click', function () {
    note.textContent = '';
    new W.Countdown('#short-countdown', {
      to: Date.now() + 15000,
      units: ['minutes', 'seconds'],
      label: 'Short demo',
      theme: theme(),
      completeMessage: 'Time is up!',
      onComplete: function () {
        note.textContent = 'onComplete ran at ' + new Date().toLocaleTimeString();
      },
    });
  });

  // Playground.
  var preview = null;
  $('#opt-to').value = '2026-12-25T18:00:00';

  function units() {
    return Array.prototype.map.call(document.querySelectorAll('input[name="unit"]:checked'), function (i) { return i.value; });
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  function apply() {
    var to = $('#opt-to').value || '2026-12-25T18:00:00';
    var zone = $('#opt-zone').value;
    var format = $('#opt-format').value;
    var labels = $('#opt-labels').value;
    var locale = $('#opt-locale').value;
    var message = $('#opt-message').value;
    var list = units();
    var trim = $('#opt-trim').checked;
    var rtl = locale === 'ur' || locale === 'ar';

    var wrap = $('#preview-wrap');
    wrap.setAttribute('lang', locale);
    wrap.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    try {
      var options = {
        to: to,
        timeZone: zone,
        format: format,
        labels: labels === 'none' ? false : labels,
        locale: locale,
        units: list.length ? list : undefined,
        trim: trim,
        completeMessage: message,
        theme: theme(),
        label: 'Countdown preview',
      };
      if (!list.length) delete options.units;
      if (preview) preview.update(options);
      else preview = new W.Countdown('#preview', options);
    } catch (e) {
      $('#preview').textContent = e.message;
    }

    var attrs = ['data-countdown="' + esc(to.slice(0, 16)) + '"'];
    if (zone) attrs.push('data-time-zone="' + esc(zone) + '"');
    if (format !== 'full') attrs.push('data-format="' + format + '"');
    if (list.length && list.length < 4) attrs.push('data-units="' + list.join(',') + '"');
    if (labels !== 'long') attrs.push('data-labels="' + labels + '"');
    if (trim) attrs.push('data-trim');
    if (message) attrs.push('data-complete-message="' + esc(message) + '"');
    var open = '<div ' + (locale !== 'en' ? 'lang="' + locale + '"' + (rtl ? ' dir="rtl"' : '') + '\n     ' : '') + attrs.join('\n     ') + '>';
    var code = $('#snippet');
    code.textContent = open + '</div>\n\n<script src="https://cdn.jsdelivr.net/gh/asimcreative/countdown-timer-widget@v1.0.1/dist/countdown-timer-widget.min.js"></script>';
    window.demoHighlight(code);
  }

  document.querySelectorAll('.controls input, .controls select').forEach(function (el) {
    el.addEventListener('change', apply);
  });
  $('#opt-message').addEventListener('input', apply);
  document.addEventListener('demo:theme', function () { if (preview) apply(); });
  apply();
})();
