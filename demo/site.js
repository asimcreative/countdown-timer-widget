// Shared demo page helpers: theme toggle, copy buttons and a tiny, safe
// syntax highlighter for the code samples. No dependencies.
(function () {
  'use strict';

  var root = document.documentElement;
  var KEY = 'asim-demo-theme';

  // Theme toggle. The pre-paint script in <head> already set data-theme.
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode */ }
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      var use = btn.querySelector('use');
      if (use) use.setAttribute('href', theme === 'light' ? '#i-moon' : '#i-sun');
    }
    document.dispatchEvent(new CustomEvent('demo:theme', { detail: theme }));
  }

  window.demoTheme = function () {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  };

  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    setTheme(window.demoTheme());
    toggle.addEventListener('click', function () {
      setTheme(window.demoTheme() === 'light' ? 'dark' : 'light');
    });
  }

  // Polite announcements for screen readers (copy feedback etc.).
  var announcer = document.getElementById('announcer');
  window.demoAnnounce = function (text) {
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(function () { announcer.textContent = text; }, 50);
  };

  // Copy buttons: data-copy="#selector" or the <pre> in the same .code block.
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ }
      area.remove();
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var sel = btn.getAttribute('data-copy');
    var source = sel ? document.querySelector(sel) : btn.closest('.code, .install').querySelector('pre, code');
    if (!source) return;
    var label = btn.querySelector('.label-text');
    copyText(source.textContent.trim()).then(function () {
      if (label) {
        label.textContent = 'Copied';
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { label.textContent = 'Copy'; }, 1600);
      }
      window.demoAnnounce('Copied to clipboard');
    }, function () {
      window.demoAnnounce('Copy failed, select the text and copy it manually');
    });
  });

  // Highlighter: escapes everything, then wraps comments, strings, keywords
  // and tags in spans. Good enough for short README-style samples.
  var RULES = {
    js: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(import|from|export|const|let|var|function|return|await|async|new|if|else|true|false|null|undefined|default|typeof)\b/g,
    html: /(<!--[\s\S]*?-->)|("[^"\n]*")|(<\/?[\w-]+|\/?>)/g,
    css: /(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(--[\w-]+|@media|@keyframes)/g,
  };
  var CLASSES = ['tok-com', 'tok-str', 'tok-kw'];

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  window.demoHighlight = function (code) {
    var lang = code.getAttribute('data-lang');
    var re = RULES[lang];
    if (!re) return;
    var text = code.textContent;
    var out = '';
    var last = 0;
    re.lastIndex = 0;
    var m;
    while ((m = re.exec(text))) {
      out += escapeHtml(text.slice(last, m.index));
      for (var i = 1; i <= 3; i++) {
        if (m[i] !== undefined) {
          var cls = lang === 'html' && i === 3 ? 'tok-tag' : CLASSES[i - 1];
          out += '<span class="' + cls + '">' + escapeHtml(m[0]) + '</span>';
          break;
        }
      }
      last = re.lastIndex;
    }
    code.innerHTML = out + escapeHtml(text.slice(last));
  };

  Array.prototype.forEach.call(document.querySelectorAll('pre code[data-lang]'), window.demoHighlight);
})();
