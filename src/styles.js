// Default stylesheet, injected once (opt out with `injectStyles: false` and
// load dist/countdown-timer-widget.css). Theme with CSS custom properties:
// .ctw { --ctw-accent: #e11d48; --ctw-size: 3rem; }

const dark =
  '--ctw-bg:#151b26;--ctw-fg:#eef2f7;--ctw-muted:#a3adbd;--ctw-border:rgba(255,255,255,.12);' +
  '--ctw-accent:#4ade80;color-scheme:dark';

export const css = `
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
