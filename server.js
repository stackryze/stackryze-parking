const http = require('node:http');

const PORT = Number(process.env.PORT || 80);

const DOMAINS_URL = 'https://domain.stackryze.com';
const DNS_URL = 'https://dns.stackryze.com';
const STATUS_URL = 'https://status.stackryze.com';
const DOCS_URL = 'https://docs.stackryze.com';
const NAMESERVERS = ['ns1.stackryze.com', 'ns2.stackryze.com', 'ns3.stackryze.com'];

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function parseHost(raw) {
    const host = String(raw || '').split(':')[0].trim().toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
    if (host.length > 253 || /^[\d.]+$/.test(host)) return null;
    return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(host) ? host : null;
}

const ARROW = `<svg aria-hidden="true" class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M7 17 17 7M8 7h9v9"/></svg>`;

const LOGO = `<svg viewBox="0 0 16 16" class="logo-mark" role="img" aria-label="Stackryze" fill="currentColor"><path d="m14.12 10.163 1.715.858c.22.11.22.424 0 .534L8.267 15.34a.6.6 0 0 1-.534 0L.165 11.555a.299.299 0 0 1 0-.534l1.716-.858 5.317 2.659c.505.252 1.1.252 1.604 0l5.317-2.66Z"/><path d="m14.12 6.576 1.715.858c.22.11.22.424 0 .534l-7.568 3.784a.6.6 0 0 1-.534 0L.165 7.968a.299.299 0 0 1 0-.534l1.716-.858 5.317 2.659c.505.252 1.1.252 1.604 0Z" opacity="0.72"/><path d="M7.733.063a.6.6 0 0 1 .534 0l7.568 3.784a.3.3 0 0 1 0 .535L8.267 8.165a.6.6 0 0 1-.534 0L.165 4.382a.299.299 0 0 1 0-.535Z" opacity="0.85"/></svg>`;

function renderPage(domain) {
    const name = domain ? esc(domain) : 'This domain';
    const title = domain ? `${esc(domain)} · Registered at Stackryze Domains` : 'Registered at Stackryze Domains';
    const nsRows = NAMESERVERS.map((ns) => `<span class="ns">${ns}</span>`).join('');

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<meta name="theme-color" content="#09090b" />
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Instrument+Serif&display=swap" rel="stylesheet" />
<style>
:root {
  color-scheme: dark;
  --iris: #a78bfa;
  --iris-bright: #c4b5fd;
  --iris-deep: #6d3fd6;
  --term: #4da3ff;
  --ink: #09090b;
  --ink-2: #0f0f11;
  --ink-3: #17171a;
  --paper: #ececec;
  --dim: #9a9a9e;
  --line: rgb(255 255 255 / 0.08);
  --line-strong: rgb(255 255 255 / 0.16);
  --spring: cubic-bezier(0.34, 1.42, 0.64, 1);
  --spring-soft: cubic-bezier(0.22, 1.24, 0.36, 1);
  --sans: "Geist", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
  --serif: "Instrument Serif", Georgia, serif;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; }
html { -webkit-text-size-adjust: 100%; }
body {
  min-height: 100dvh;
  background: var(--ink);
  color: var(--paper);
  font-family: var(--sans);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
a { color: inherit; text-decoration: none; }
:focus-visible { outline: 2px solid var(--iris); outline-offset: 2px; }
::selection { background: var(--iris); color: var(--ink); }

body::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 50;
  pointer-events: none;
  opacity: 0.035;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

.container { width: 100%; max-width: 84rem; margin-inline: auto; padding-inline: 1.25rem; }
@media (min-width: 768px) { .container { padding-inline: 2rem; } }

/* ---- Header ---- */
.nav {
  position: absolute;
  inset: 0 0 auto 0;
  z-index: 20;
  height: 4.5rem;
  background: linear-gradient(180deg, rgb(9 9 11 / 0.72) 0%, rgb(9 9 11 / 0) 100%);
}
.nav .container { height: 100%; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.brand { display: inline-flex; align-items: center; gap: 0.625rem; }
.logo-mark { width: 22px; height: 22px; color: var(--paper); }
.brand-name { font-family: var(--serif); font-size: 19px; line-height: 1; }
.nav-links { display: flex; align-items: center; gap: 0.25rem; }
.nav-link {
  padding: 0.5rem 0.75rem;
  font-size: 13px;
  color: var(--dim);
  border-radius: 6px;
  transition: color 200ms ease;
}
.nav-link:hover { color: var(--paper); }
@media (max-width: 640px) { .nav-link.hide-sm { display: none; } }

/* ---- Buttons ---- */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  height: 3rem;
  padding-inline: 1.25rem;
  border: 1px solid;
  border-radius: 8px;
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  white-space: nowrap;
  transition: background-color 220ms ease, border-color 220ms ease, color 220ms ease, transform 380ms var(--spring);
}
.btn:active { transform: scale(0.96); }
.btn .arrow { width: 16px; height: 16px; transition: transform 360ms var(--spring); }
.btn:hover .arrow { transform: translate(2px, -2px); }
.btn-sm { height: 2.25rem; padding-inline: 1rem; gap: 0.5rem; font-size: 11px; }
.btn-sm .arrow { width: 14px; height: 14px; }
.btn-solid { border-color: var(--iris); background: var(--iris); color: var(--ink); }
.btn-solid:hover { border-color: var(--iris-bright); background: var(--iris-bright); }
.btn-ghost { border-color: var(--line-strong); background: rgb(9 9 11 / 0.4); color: var(--paper); }
.btn-ghost:hover { border-color: var(--iris); color: var(--iris); }
.btn-dark { border-color: var(--ink); background: var(--ink); color: var(--iris); }
.btn-dark:hover { background: var(--ink-3); }
.btn-outline-ink { border-color: rgb(9 9 11 / 0.4); color: var(--ink); }
.btn-outline-ink:hover { background: rgb(9 9 11 / 0.1); }

/* ---- Hero ---- */
.hero {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--line);
  padding-top: 4.5rem;
}
.hero-bg { position: absolute; inset: 0; pointer-events: none; background: var(--ink); }
.hero-bg canvas {
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0.8;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
.hero-bg::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(90deg, rgb(9 9 11 / 0.94) 0%, rgb(9 9 11 / 0.72) 40%, rgb(9 9 11 / 0.18) 74%, rgb(9 9 11 / 0.34) 100%),
    linear-gradient(180deg, rgb(9 9 11 / 0.5) 0%, transparent 30%, transparent 70%, rgb(9 9 11 / 0.92) 100%);
}
.hero-bg::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: radial-gradient(ellipse 40% 50% at 78% 38%, rgb(167 139 250 / 0.12) 0%, transparent 70%);
}
.hero-inner {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 3rem;
  align-items: center;
  min-height: calc(100dvh - 4.5rem);
  padding-block: 4rem;
}
@media (min-width: 1024px) {
  .hero-inner { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 4rem; padding-block: 6rem; }
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.375rem 0.75rem;
  border: 1px solid var(--line-strong);
  background: rgb(9 9 11 / 0.5);
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--iris);
}
.pulse { position: relative; width: 7px; height: 7px; border-radius: 999px; background: var(--iris); }
.pulse::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--iris);
  animation: pulse 2.2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}
@keyframes pulse { from { transform: scale(1); opacity: 0.9; } to { transform: scale(3.4); opacity: 0; } }

h1 {
  margin-top: 1.75rem;
  font-size: clamp(2.1rem, 5.6vw, 4.5rem);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
.hero-copy { container-type: inline-size; min-width: 0; }
h1 .domain { display: block; color: var(--iris); overflow-wrap: anywhere; }
@supports (font-size: 1cqi) {
  h1 .domain { font-size: min(1em, calc(100cqi / (var(--len, 12) * 0.56))); white-space: nowrap; overflow-wrap: normal; }
}
.lede {
  margin-top: 1.5rem;
  max-width: 48ch;
  font-size: clamp(1rem, 1.4vw, 1.125rem);
  line-height: 1.65;
  color: var(--dim);
  text-wrap: pretty;
}
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2.5rem; }

.reveal { animation: hero-in 700ms var(--spring-soft) var(--d, 0ms) both; }
@keyframes hero-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

/* ---- Terminal panel ---- */
.panel {
  border: 1px solid var(--line-strong);
  background: rgb(15 15 17 / 0.82);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  box-shadow: 0 30px 80px -30px rgb(10 6 24 / 0.9);
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--line);
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dim);
}
.dots { display: inline-flex; gap: 6px; }
.dots i { width: 8px; height: 8px; background: var(--line-strong); }
.panel-body { padding: 0.5rem 0; font-family: var(--mono); font-size: 13px; }
.row {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
  gap: 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px dashed var(--line);
}
.row:last-child { border-bottom: 0; }
.row dt { color: var(--dim); }
.row dd { color: var(--paper); overflow-wrap: anywhere; }
.row dd .ns { display: block; color: var(--term); }
.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.tag-ok { color: #4ade80; border-color: rgb(74 222 128 / 0.35); background: rgb(74 222 128 / 0.06); }
.tag-warn { color: #fbbf24; border-color: rgb(251 191 36 / 0.35); background: rgb(251 191 36 / 0.06); }
.panel-foot {
  padding: 0.875rem 1rem;
  border-top: 1px solid var(--line);
  font-family: var(--mono);
  font-size: 12px;
  color: var(--dim);
  background-image: linear-gradient(rgb(167 139 250 / 0.05) 1px, transparent 1px);
  background-size: 100% 6px;
}
.panel-foot .prompt { color: var(--iris); }
.cursor {
  display: inline-block;
  width: 0.5em;
  height: 1em;
  margin-left: 2px;
  background: var(--iris);
  vertical-align: -0.12em;
  animation: blink 1s steps(1) infinite;
}
@keyframes blink { 50% { opacity: 0; } }
@media (max-width: 480px) { .row { grid-template-columns: 1fr; gap: 0.25rem; } }

/* ---- Owner steps ---- */
.section { padding-block: 5rem; border-bottom: 1px solid var(--line); }
@media (min-width: 1024px) { .section { padding-block: 7rem; } }
.section h2 {
  max-width: 24ch;
  font-size: clamp(1.85rem, 4vw, 3rem);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.section .sub { margin-top: 1rem; max-width: 58ch; font-size: clamp(1rem, 1.3vw, 1.125rem); line-height: 1.65; color: var(--dim); }
.steps {
  display: grid;
  gap: 1px;
  margin-top: 3.5rem;
  border: 1px solid var(--line);
  background: var(--line);
}
@media (min-width: 900px) { .steps { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.step {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 2rem 1.75rem;
  background: var(--ink);
  transition: background-color 240ms ease;
}
.step:hover { background: var(--ink-2); }
.step-num { font-family: var(--mono); font-size: 12px; letter-spacing: 0.1em; color: var(--iris); }
.step h3 { font-size: 1.25rem; font-weight: 600; letter-spacing: -0.02em; }
.step p { font-size: 15px; line-height: 1.6; color: var(--dim); }
.step code {
  font-family: var(--mono);
  font-size: 13px;
  padding: 0.1rem 0.35rem;
  border: 1px solid var(--line);
  background: var(--ink-3);
  color: var(--paper);
}
.step-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  margin-top: auto;
  padding: 0.55rem 0.95rem;
  overflow: hidden;
  border-bottom: 1px solid currentColor;
  font-weight: 600;
  font-size: 14px;
  color: var(--paper);
  transition: color 240ms ease;
}
.step-link::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  background: var(--iris-deep);
  transform: scaleY(0);
  transform-origin: bottom center;
  transition: transform 380ms var(--spring);
}
.step-link > * { position: relative; z-index: 1; }
.step-link .arrow { width: 15px; height: 15px; transition: transform 360ms var(--spring); }
@media (hover: hover) and (pointer: fine) {
  .step-link:hover { color: #fff; }
  .step-link:hover::before { transform: scaleY(1); }
  .step-link:hover .arrow { transform: translate(2px, -2px); }
}
.hatch { background-image: repeating-linear-gradient(135deg, rgb(255 255 255 / 0.045) 0 1px, transparent 1px 10px); }

/* ---- CTA band ---- */
.cta {
  position: relative;
  overflow: hidden;
  background-color: var(--iris);
  background-image: repeating-linear-gradient(135deg, rgb(9 9 11 / 0.09) 0 2px, transparent 2px 14px);
  color: var(--ink);
}
.cta .container { display: grid; gap: 2.5rem; padding-block: 5rem; }
@media (min-width: 1024px) {
  .cta .container { grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); align-items: center; padding-block: 7rem; }
}
.cta h2 { font-size: clamp(2.25rem, 5.5vw, 4.5rem); font-weight: 700; line-height: 0.98; letter-spacing: -0.045em; text-wrap: balance; }
.cta p { margin-top: 1.5rem; max-width: 46ch; font-size: 1.125rem; font-weight: 500; color: rgb(9 9 11 / 0.75); }
.cta-actions { display: flex; flex-direction: column; gap: 0.75rem; }
.cta-actions .btn { justify-content: center; }
@media (min-width: 1024px) { .cta-actions { align-items: flex-end; } .cta-actions .btn { width: 18rem; } }

/* ---- Footer ---- */
footer { position: relative; z-index: 2; }
.foot-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding-block: 3rem;
}
.foot-links { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; }
.foot-links a { font-size: 13px; color: var(--dim); transition: color 200ms ease; }
.foot-links a:hover { color: var(--paper); }
.wordmark-wrap { overflow: hidden; border-top: 1px solid var(--line); padding: 2rem 1rem 0.75rem; }
@media (min-width: 640px) { .wordmark-wrap { padding: 3rem 1.5rem 1rem; } }
.wordmark {
  display: block;
  width: 100%;
  text-align: center;
  font-size: clamp(3.5rem, 15.5vw, 14rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.05em;
  background: linear-gradient(180deg, rgb(167 139 250 / 0.3) 0%, rgb(167 139 250 / 0.13) 50%, rgb(167 139 250 / 0.02) 86%, rgb(9 9 11 / 0) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  user-select: none;
}
.foot-bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 1.5rem;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--dim);
}

@media (prefers-reduced-motion: reduce) {
  .reveal, .pulse::after, .cursor { animation: none; }
  .btn, .btn .arrow, .step-link, .step-link::before, .step-link .arrow { transition: none; }
}
</style>
</head>
<body>
<header class="nav">
  <div class="container">
    <a class="brand" href="${DOMAINS_URL}">${LOGO}<span class="brand-name">Stackryze Domains</span></a>
    <nav class="nav-links" aria-label="Primary">
      <a class="nav-link hide-sm" href="${DOCS_URL}">Docs</a>
      <a class="nav-link hide-sm" href="${STATUS_URL}">Status</a>
      <a class="btn btn-solid btn-sm" href="${DOMAINS_URL}/dashboard">Dashboard${ARROW}</a>
    </nav>
  </div>
</header>

<main>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-bg" aria-hidden="true"><canvas id="dither"></canvas></div>
    <div class="container hero-inner">
      <div class="hero-copy" style="--len:${domain ? domain.length : 11}">
        <span class="eyebrow reveal" style="--d:0ms"><span class="pulse"></span>Registered at Stackryze Domains</span>
        <h1 id="hero-title" class="reveal" style="--d:80ms"><span class="domain">${name}</span>is taken, but not set up yet.</h1>
        <p class="lede reveal" style="--d:160ms">This name is registered through Stackryze Domains and points at our nameservers, but its owner hasn't added any DNS records yet. Nothing is broken &mdash; it's just waiting to go live.</p>
        <div class="actions reveal" style="--d:240ms">
          <a class="btn btn-solid" href="${DNS_URL}">Set up DNS${ARROW}</a>
          <a class="btn btn-ghost" href="${DOMAINS_URL}">Get your own domain${ARROW}</a>
        </div>
      </div>

      <aside class="panel reveal" style="--d:320ms" aria-label="Domain status">
        <div class="panel-head"><span class="dots"><i></i><i></i><i></i></span><span>whois · dns</span></div>
        <dl class="panel-body">
          <div class="row"><dt>Domain</dt><dd>${name}</dd></div>
          <div class="row"><dt>Registrar</dt><dd>Stackryze Domains</dd></div>
          <div class="row"><dt>Registration</dt><dd><span class="tag tag-ok">Active</span></dd></div>
          <div class="row"><dt>Nameservers</dt><dd>${nsRows}</dd></div>
          <div class="row"><dt>DNS zone</dt><dd><span class="tag tag-warn">Not configured</span></dd></div>
        </dl>
        <div class="panel-foot"><span class="prompt">$</span> dig +short ${name} <span class="cursor"></span></div>
      </aside>
    </div>
  </section>

  <section class="section hatch" aria-labelledby="owner-title">
    <div class="container">
      <h2 id="owner-title">Own this domain? Make it live in minutes.</h2>
      <p class="sub">Pick where your DNS should live. Either way, changes start resolving worldwide shortly after you save them.</p>
      <div class="steps">
        <article class="step">
          <span class="step-num">01</span>
          <h3>Use Stackryze DNS</h3>
          <p>Add <code>${name}</code> to Stackryze DNS and create records from a clean dashboard. Free, fast, and already wired to these nameservers.</p>
          <a class="step-link" href="${DNS_URL}"><span>Open Stackryze DNS</span>${ARROW}</a>
        </article>
        <article class="step">
          <span class="step-num">02</span>
          <h3>Bring your own DNS</h3>
          <p>Prefer Cloudflare or another provider? Change the nameservers for this domain in your Stackryze Domains dashboard.</p>
          <a class="step-link" href="${DOMAINS_URL}/dashboard"><span>Manage nameservers</span>${ARROW}</a>
        </article>
        <article class="step">
          <span class="step-num">03</span>
          <h3>Watch it go live</h3>
          <p>Records propagate across our three-region nameserver network. Check the live health of every service anytime.</p>
          <a class="step-link" href="${STATUS_URL}"><span>View system status</span>${ARROW}</a>
        </article>
      </div>
    </div>
  </section>

  <section class="cta" aria-labelledby="cta-title">
    <div class="container">
      <div>
        <h2 id="cta-title">Your name is probably still free.</h2>
        <p>Search, sign in with Stackryze, and point it anywhere. It takes about a minute.</p>
      </div>
      <div class="cta-actions">
        <a class="btn btn-dark" href="${DOMAINS_URL}">Claim a domain${ARROW}</a>
        <a class="btn btn-outline-ink" href="${DNS_URL}">Try Stackryze DNS${ARROW}</a>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="container">
    <div class="foot-top">
      <a class="brand" href="https://stackryze.com">${LOGO}<span class="brand-name">Stackryze</span></a>
      <nav class="foot-links" aria-label="Footer">
        <a href="${DOMAINS_URL}">Domains</a>
        <a href="${DNS_URL}">DNS</a>
        <a href="${DOCS_URL}">Docs</a>
        <a href="${STATUS_URL}">Status</a>
        <a href="${DOMAINS_URL}/abuse">Report abuse</a>
      </nav>
    </div>
    <div class="wordmark-wrap" aria-hidden="true"><span class="wordmark">Stackryze</span></div>
    <div class="foot-bottom">
      <span>&copy; ${new Date().getFullYear()} Stackryze. All rights reserved.</span>
      <span>This page is shown for registered domains without DNS records.</span>
    </div>
  </div>
</footer>

<script>
(() => {
  const canvas = document.getElementById('dither');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const palette = ['#08070c', '#110e1c', '#1d1733', '#33285c', '#5a469e'].map((h) => [
    parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)
  ]);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);
  const PIXEL = 4;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, img = null, raf = 0, last = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, Math.ceil(rect.width / PIXEL));
    h = Math.max(1, Math.ceil(rect.height / PIXEL));
    canvas.width = w;
    canvas.height = h;
    img = ctx.createImageData(w, h);
  }

  function draw(t) {
    const d = img.data;
    const levels = palette.length - 1;
    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;
        let v = 0.2 + nx * 0.55;
        v += 0.18 * Math.sin(nx * 9 + t * 0.6) * Math.cos(ny * 7 - t * 0.4);
        v += 0.12 * Math.sin((nx + ny) * 14 - t * 0.9);
        v -= Math.abs(ny - 0.42) * 0.35;
        const q = Math.min(levels, Math.max(0, Math.round(v * levels + bayer[(y & 3) * 4 + (x & 3)])));
        const c = palette[q];
        const i = (y * w + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 83) return;
    last = now;
    draw(now / 1000);
  }

  resize();
  draw(0);
  if (!reduce) raf = requestAnimationFrame(loop);
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); draw(last / 1000); }, 120);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduce) raf = requestAnimationFrame(loop);
  });
})();
</script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
    if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('ok');
        return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        res.end();
        return;
    }
    const html = renderPage(parseHost(req.headers.host));
    res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : html);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`[stackryze-parking] listening on :${PORT}`);
});
